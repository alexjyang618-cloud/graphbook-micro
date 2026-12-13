// Desktop shell for AP Micro Graphbook: one window hosting the app in the Edge WebView2 runtime that ships with Windows.
// Written for the C# 5 compiler included in .NET Framework so it builds without installing anything.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("AP Micro Graphbook")]
[assembly: AssemblyProduct("AP Micro Graphbook")]
[assembly: AssemblyDescription("Interactive AP Microeconomics notes and graphs")]
[assembly: AssemblyVersion("1.1.0.0")]
[assembly: AssemblyFileVersion("1.1.0.0")]

static class Program
{
    internal static readonly string Dir = Path.GetDirectoryName(Application.ExecutablePath);
    internal static readonly string Data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "AP Micro Graphbook");

    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr hwnd, int cmd);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr hwnd);

    [STAThread]
    static void Main()
    {
        // One window only: a second launch brings the first to the front.
        bool first;
        Mutex one = new Mutex(true, "APMicroGraphbook.SingleInstance", out first);
        if (!first)
        {
            int me = Process.GetCurrentProcess().Id;
            foreach (Process p in Process.GetProcessesByName(Path.GetFileNameWithoutExtension(Application.ExecutablePath)))
            {
                if (p.Id == me || p.MainWindowHandle == IntPtr.Zero) continue;
                if (IsIconic(p.MainWindowHandle)) ShowWindow(p.MainWindowHandle, 9);
                SetForegroundWindow(p.MainWindowHandle);
                break;
            }
            return;
        }
        // The WebView2 assemblies live in bin\ to keep the app folder tidy.
        AppDomain.CurrentDomain.AssemblyResolve += delegate(object s, ResolveEventArgs e)
        {
            string f = Path.Combine(Dir, "bin", new AssemblyName(e.Name).Name + ".dll");
            return File.Exists(f) ? Assembly.LoadFrom(f) : null;
        };
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Run();
        GC.KeepAlive(one);
    }

    // Kept out of Main so the WebView2 types are not resolved before the handler above is attached.
    [MethodImpl(MethodImplOptions.NoInlining)]
    static void Run()
    {
        Application.Run(new Shell());
    }
}

class Shell : Form
{
    [DllImport("dwmapi.dll")]
    static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int value, int size);

    const string Host = "graphbook.example";
    static readonly Color Dark = Color.FromArgb(10, 10, 11), Light = Color.White;
    static readonly string Placement = Path.Combine(Program.Data, "window.txt");
    readonly WebView2 web = new WebView2();

    // The app normally fills the whole screen with no Windows title bar. `windowed` is where it sits when it does not.
    bool full = true, windowedMax;
    Rectangle windowed;

    public Shell()
    {
        Text = "AP Micro Graphbook";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        float k;
        using (Graphics g = CreateGraphics()) k = g.DpiX / 96f;
        MinimumSize = new Size((int)(420 * k), (int)(520 * k));
        if (!Restore())
        {
            Rectangle area = Screen.PrimaryScreen.WorkingArea;
            Size size = new Size(Math.Min((int)(1480 * k), area.Width - 60), Math.Min((int)(940 * k), area.Height - 80));
            windowed = new Rectangle(area.X + (area.Width - size.Width) / 2, area.Y + (area.Height - size.Height) / 2, size.Width, size.Height);
        }
        StartPosition = FormStartPosition.Manual;
        Apply(Screen.FromRectangle(windowed));
        BackColor = SystemDark() ? Dark : Light;       // paint the right ground before the page arrives
        web.Dock = DockStyle.Fill;
        web.DefaultBackgroundColor = BackColor;
        Controls.Add(web);
        Load += OnLoad;
        FormClosing += delegate { Remember(); };
    }

    // Put the window into its current mode: borderless over the entire screen, or an ordinary resizable window.
    void Apply(Screen screen)
    {
        if (full)
        {
            WindowState = FormWindowState.Normal;
            FormBorderStyle = FormBorderStyle.None;
            Bounds = screen.Bounds;
        }
        else
        {
            FormBorderStyle = FormBorderStyle.Sizable;
            WindowState = FormWindowState.Normal;
            Bounds = windowed;
            if (windowedMax) WindowState = FormWindowState.Maximized;
            Icon mark = Icon; Icon = null; Icon = mark;     // the returning title bar needs its icon handed over again
        }
    }

    void Toggle()
    {
        Screen here = Screen.FromControl(this);
        if (!full) Track();
        full = !full;
        Apply(here);
        Tint(BackColor == Dark);
        Announce();
    }

    // Note where the ordinary window is, so leaving full screen later returns to the same place.
    void Track()
    {
        if (full || WindowState == FormWindowState.Minimized) return;
        windowedMax = WindowState == FormWindowState.Maximized;
        windowed = windowedMax ? RestoreBounds : Bounds;
    }

    // Tell the page which controls to show.
    void Announce()
    {
        if (web.CoreWebView2 != null) web.CoreWebView2.PostWebMessageAsString(full ? "fs:1" : "fs:0");
    }

    // Windows' own light/dark setting for apps. The embedded browser does not always pick this up for a desktop host,
    // so it is read here and passed on; the page's own toggle still overrides it.
    static bool SystemDark()
    {
        try
        {
            object v = Microsoft.Win32.Registry.GetValue(@"HKEY_CURRENT_USER\Software\Microsoft\Windows\CurrentVersion\Themes\Personalize", "AppsUseLightTheme", 1);
            return v is int && (int)v == 0;
        }
        catch (Exception) { return false; }
    }

    // Read back the last placement, if that spot is still on a connected screen. File: x,y,width,height,maximised,fullscreen
    bool Restore()
    {
        try
        {
            string[] p = File.ReadAllText(Placement).Split(',');
            if (p.Length > 5) full = p[5] != "0";
            Rectangle r = new Rectangle(int.Parse(p[0]), int.Parse(p[1]), int.Parse(p[2]), int.Parse(p[3]));
            bool visible = false;
            foreach (Screen s in Screen.AllScreens) if (s.WorkingArea.IntersectsWith(r)) visible = true;
            if (!visible || r.Width < 300 || r.Height < 300) return false;
            windowed = r;
            windowedMax = p[4] == "1";
            return true;
        }
        catch (Exception) { return false; }
    }

    void Remember()
    {
        try
        {
            Track();
            Directory.CreateDirectory(Program.Data);
            File.WriteAllText(Placement, windowed.X + "," + windowed.Y + "," + windowed.Width + "," + windowed.Height + "," + (windowedMax ? "1" : "0") + "," + (full ? "1" : "0"));
        }
        catch (Exception) { }
    }

    async void OnLoad(object sender, EventArgs e)
    {
        Tint(SystemDark());
        try
        {
            if (!File.Exists(Path.Combine(Program.Dir, "index.html")))
                throw new FileNotFoundException("index.html is missing. Keep this program in the same folder as the app's files.");
            CoreWebView2Environment.SetLoaderDllFolderPath(Path.Combine(Program.Dir, "bin"));
            CoreWebView2Environment env = await CoreWebView2Environment.CreateAsync(null, Program.Data);
            await web.EnsureCoreWebView2Async(env);
            CoreWebView2 core = web.CoreWebView2;
            core.Profile.PreferredColorScheme = SystemDark() ? CoreWebView2PreferredColorScheme.Dark : CoreWebView2PreferredColorScheme.Light;
            core.SetVirtualHostNameToFolderMapping(Host, Program.Dir, CoreWebView2HostResourceAccessKind.Allow);
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.WebMessageReceived += delegate(object s, CoreWebView2WebMessageReceivedEventArgs a)
            {
                switch (a.TryGetWebMessageAsString())
                {
                    case "theme:dark": Tint(true); break;
                    case "theme:light": Tint(false); break;
                    case "win:state": Announce(); break;
                    case "win:toggle": Toggle(); break;
                    case "win:min": WindowState = FormWindowState.Minimized; break;
                    case "win:close": Close(); break;
                }
            };
            core.DocumentTitleChanged += delegate(object s, object a)
            {
                if (!string.IsNullOrEmpty(core.DocumentTitle)) Text = core.DocumentTitle;
            };
            // Anything that tries to open a new window goes to the default browser instead.
            core.NewWindowRequested += delegate(object s, CoreWebView2NewWindowRequestedEventArgs a)
            {
                a.Handled = true;
                try { Process.Start(a.Uri); } catch (Exception) { }
            };
            core.Navigate("https://" + Host + "/index.html");
        }
        catch (Exception ex)
        {
            MessageBox.Show(this, "AP Micro Graphbook could not start.\n\n" + ex.Message +
                "\n\nIt needs the Microsoft Edge WebView2 Runtime, which is part of Windows 11. You can also open index.html in any browser.",
                "AP Micro Graphbook", MessageBoxButtons.OK, MessageBoxIcon.Warning);
            Close();
        }
    }

    // Match the window frame and the pre-paint background to the page's theme.
    void Tint(bool dark)
    {
        BackColor = dark ? Dark : Light;
        web.DefaultBackgroundColor = BackColor;
        int v = dark ? 1 : 0;
        DwmSetWindowAttribute(Handle, 20, ref v, 4);
    }
}
