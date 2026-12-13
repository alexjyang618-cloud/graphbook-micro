// Installer and uninstaller for AP Micro Graphbook, in one small program.
//   Setup.exe                 window with an Install button
//   Setup.exe /silent         install without a window   (/desktop adds a desktop shortcut, /launch opens the app after)
//   Uninstall.exe /uninstall  remove the app             (/silent skips the confirmation)
// It installs for the current user only, so it never asks for administrator rights. The app's files travel inside
// this program as embedded resources named payload/<relative path>.
using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

[assembly: AssemblyTitle("AP Micro Graphbook Setup")]
[assembly: AssemblyProduct("AP Micro Graphbook")]
[assembly: AssemblyVersion("1.1.0.0")]
[assembly: AssemblyFileVersion("1.1.0.0")]

static class App
{
    public const string Name = "AP Micro Graphbook", Exe = "AP Micro Graphbook.exe", Version = "1.1.0";
    const string RegKey = @"Software\Microsoft\Windows\CurrentVersion\Uninstall\APMicroGraphbook";

    static string Local { get { return Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData); } }
    public static string Dir { get { return Path.Combine(Local, "Programs", Name); } }
    static string DataDir { get { return Path.Combine(Local, Name); } }
    static string StartLink { get { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.Programs), Name + ".lnk"); } }
    static string DeskLink { get { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), Name + ".lnk"); } }
    public static bool Installed { get { return File.Exists(Path.Combine(Dir, Exe)); } }

    static bool Has(string[] args, string flag)
    {
        foreach (string a in args) if (string.Equals(a, flag, StringComparison.OrdinalIgnoreCase)) return true;
        return false;
    }

    [STAThread]
    static int Main(string[] args)
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        bool silent = Has(args, "/silent");
        try
        {
            if (Has(args, "/cleanup")) { Remove(silent); return 0; }
            if (Has(args, "/uninstall")) { RunFromTemp(silent); return 0; }
            if (silent) { Install(Has(args, "/desktop")); if (Has(args, "/launch")) Launch(); return 0; }
            Application.Run(new SetupForm());
            return 0;
        }
        catch (Exception ex)
        {
            if (!silent) MessageBox.Show(ex.Message, Name + " Setup", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }

    public static void Install(bool desktop)
    {
        Assembly asm = Assembly.GetExecutingAssembly();
        string[] names = Array.FindAll(asm.GetManifestResourceNames(), delegate(string n) { return n.StartsWith("payload/"); });
        if (names.Length == 0) throw new InvalidOperationException("This copy of Setup contains no application files.");
        CloseRunning();
        Directory.CreateDirectory(Dir);
        long bytes = 0;
        foreach (string n in names)
        {
            string target = Path.Combine(Dir, n.Substring(8).Replace('/', Path.DirectorySeparatorChar));
            Directory.CreateDirectory(Path.GetDirectoryName(target));
            using (Stream src = asm.GetManifestResourceStream(n))
            using (FileStream dst = new FileStream(target, FileMode.Create, FileAccess.Write))
            {
                src.CopyTo(dst);
                bytes += dst.Length;
            }
        }
        // Keep a copy of this program beside the app so Windows has something to run for "Uninstall".
        string self = Application.ExecutablePath, un = Path.Combine(Dir, "Uninstall.exe");
        if (!string.Equals(self, un, StringComparison.OrdinalIgnoreCase)) File.Copy(self, un, true);
        bytes += new FileInfo(un).Length;

        Shortcut(StartLink);
        if (desktop) Shortcut(DeskLink);

        using (RegistryKey k = Registry.CurrentUser.CreateSubKey(RegKey))
        {
            k.SetValue("DisplayName", Name);
            k.SetValue("DisplayVersion", Version);
            k.SetValue("Publisher", Name);
            k.SetValue("DisplayIcon", Path.Combine(Dir, Exe));
            k.SetValue("InstallLocation", Dir);
            k.SetValue("UninstallString", "\"" + un + "\" /uninstall");
            k.SetValue("QuietUninstallString", "\"" + un + "\" /uninstall /silent");
            k.SetValue("InstallDate", DateTime.Now.ToString("yyyyMMdd"));
            k.SetValue("EstimatedSize", (int)(bytes / 1024), RegistryValueKind.DWord);
            k.SetValue("NoModify", 1, RegistryValueKind.DWord);
            k.SetValue("NoRepair", 1, RegistryValueKind.DWord);
        }
    }

    public static void Launch()
    {
        Process.Start(new ProcessStartInfo(Path.Combine(Dir, Exe)) { WorkingDirectory = Dir });
    }

    static void Shortcut(string path)
    {
        Type t = Type.GetTypeFromProgID("WScript.Shell");
        object shell = Activator.CreateInstance(t);
        object lnk = t.InvokeMember("CreateShortcut", BindingFlags.InvokeMethod, null, shell, new object[] { path });
        Type lt = lnk.GetType();
        string exe = Path.Combine(Dir, Exe);
        lt.InvokeMember("TargetPath", BindingFlags.SetProperty, null, lnk, new object[] { exe });
        lt.InvokeMember("WorkingDirectory", BindingFlags.SetProperty, null, lnk, new object[] { Dir });
        lt.InvokeMember("IconLocation", BindingFlags.SetProperty, null, lnk, new object[] { exe + ",0" });
        lt.InvokeMember("Description", BindingFlags.SetProperty, null, lnk, new object[] { "Interactive AP Microeconomics notes and graphs" });
        lt.InvokeMember("Save", BindingFlags.InvokeMethod, null, lnk, null);
        Marshal.ReleaseComObject(lnk);
        Marshal.ReleaseComObject(shell);
    }

    // Ask an open copy of the installed app to close so its files can be replaced or removed.
    static void CloseRunning()
    {
        foreach (Process p in Process.GetProcessesByName(Path.GetFileNameWithoutExtension(Exe)))
        {
            try
            {
                if (!p.MainModule.FileName.StartsWith(Dir, StringComparison.OrdinalIgnoreCase)) continue;
                p.CloseMainWindow();
                if (!p.WaitForExit(4000)) { p.Kill(); p.WaitForExit(2000); }
            }
            catch (Exception) { }
        }
        Thread.Sleep(250);
    }

    // A program cannot delete its own folder while running from it, so uninstalling continues from a temporary copy.
    static void RunFromTemp(bool silent)
    {
        string tmp = Path.Combine(Path.GetTempPath(), "apmg-uninstall-" + Guid.NewGuid().ToString("N").Substring(0, 8) + ".exe");
        File.Copy(Application.ExecutablePath, tmp, true);
        Process.Start(new ProcessStartInfo(tmp, "/cleanup" + (silent ? " /silent" : "")) { UseShellExecute = false });
    }

    static void Remove(bool silent)
    {
        if (!silent && MessageBox.Show("Remove " + Name + " and its saved settings from this computer?", Name,
            MessageBoxButtons.YesNo, MessageBoxIcon.Question) != DialogResult.Yes) { DeleteSelfLater(); return; }
        CloseRunning();
        TryDelete(StartLink);
        TryDelete(DeskLink);
        Registry.CurrentUser.DeleteSubKeyTree(RegKey, false);
        // Only ever remove a folder that is recognisably this app's.
        if (File.Exists(Path.Combine(Dir, "Uninstall.exe")) || File.Exists(Path.Combine(Dir, Exe))) TryDeleteDir(Dir);
        if (Directory.Exists(Path.Combine(DataDir, "EBWebView")) || File.Exists(Path.Combine(DataDir, "window.txt"))) TryDeleteDir(DataDir);
        if (!silent) MessageBox.Show(Name + " has been removed.", Name, MessageBoxButtons.OK, MessageBoxIcon.Information);
        DeleteSelfLater();
    }

    static void TryDelete(string file)
    {
        try { if (File.Exists(file)) File.Delete(file); } catch (Exception) { }
    }

    static void TryDeleteDir(string dir)
    {
        for (int i = 0; i < 12 && Directory.Exists(dir); i++)
        {
            try { Directory.Delete(dir, true); } catch (Exception) { Thread.Sleep(350); }
        }
    }

    static void DeleteSelfLater()
    {
        try
        {
            Process.Start(new ProcessStartInfo("cmd.exe", "/c ping 127.0.0.1 -n 3 >nul & del /q \"" + Application.ExecutablePath + "\"")
            { CreateNoWindow = true, UseShellExecute = false, WindowStyle = ProcessWindowStyle.Hidden });
        }
        catch (Exception) { }
    }
}

class SetupForm : Form
{
    [DllImport("dwmapi.dll")]
    static extern int DwmSetWindowAttribute(IntPtr hwnd, int attr, ref int value, int size);

    static readonly Color Ink = Color.FromArgb(243, 243, 241), Paper = Color.FromArgb(10, 10, 11), Soft = Color.FromArgb(160, 161, 166), Rule = Color.FromArgb(58, 58, 62);
    readonly CheckBox desk = new CheckBox(), open = new CheckBox();
    readonly Button go = new Button(), cancel = new Button();
    readonly Label status = new Label();
    bool done;

    float k = 1f;                                  // display scale: every position below is written for 100% and multiplied up
    int S(int v) { return (int)Math.Round(v * k); }
    Point At(int x, int y) { return new Point(S(x), S(y)); }
    Size Box(int w, int h) { return new Size(S(w), S(h)); }

    public SetupForm()
    {
        Text = App.Name + " Setup";
        AutoScaleMode = AutoScaleMode.None;
        using (Graphics g = CreateGraphics()) k = g.DpiX / 96f;
        FormBorderStyle = FormBorderStyle.FixedDialog;
        MaximizeBox = false;
        MinimizeBox = false;
        StartPosition = FormStartPosition.CenterScreen;
        BackColor = Paper;
        ForeColor = Ink;
        Font = new Font("Segoe UI", 9.75F);
        ClientSize = Box(540, 392);
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);

        PictureBox logo = new PictureBox { Location = At(36, 34), Size = Box(76, 76), SizeMode = PictureBoxSizeMode.Zoom, BackColor = Paper };
        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("payload/assets/icon.png"))
            if (s != null) { MemoryStream m = new MemoryStream(); s.CopyTo(m); logo.Image = Image.FromStream(m); }

        Label title = new Label { Text = App.Name, Font = new Font("Segoe UI Semibold", 20F), AutoSize = true, Location = At(30, 122) };
        Label sub = new Label { Text = "Interactive notes and graphs for all six units of AP Microeconomics.", Location = At(36, 172), Size = Box(480, 22) };
        Label info = new Label { Text = "Installs for your Windows account only. No administrator rights needed.", ForeColor = Soft, Location = At(36, 196), Size = Box(480, 22) };
        Label line = new Label { BackColor = Rule, Location = At(36, 234), Size = new Size(S(468), 1) };

        desk.Text = "Add a shortcut to the desktop";
        desk.Location = At(38, 250); desk.Size = Box(460, 26); desk.FlatStyle = FlatStyle.Flat;
        open.Text = "Open it when setup finishes";
        open.Location = At(38, 278); open.Size = Box(460, 26); open.Checked = true; open.FlatStyle = FlatStyle.Flat;

        status.Location = At(36, 250); status.Size = Box(468, 66); status.Visible = false;

        go.Text = App.Installed ? "Update" : "Install";
        go.Size = Box(124, 38); go.Location = At(380, 332);
        go.FlatStyle = FlatStyle.Flat; go.FlatAppearance.BorderSize = 0; go.BackColor = Ink; go.ForeColor = Paper;
        go.Font = new Font("Segoe UI Semibold", 9.75F);
        go.Click += OnGo;

        cancel.Text = "Cancel";
        cancel.Size = Box(100, 38); cancel.Location = At(270, 332);
        cancel.FlatStyle = FlatStyle.Flat; cancel.FlatAppearance.BorderColor = Rule; cancel.BackColor = Paper; cancel.ForeColor = Ink;
        cancel.Click += delegate { Close(); };

        Controls.AddRange(new Control[] { logo, title, sub, info, line, desk, open, status, cancel, go });
        AcceptButton = go;
        CancelButton = cancel;
    }

    protected override void OnHandleCreated(EventArgs e)
    {
        base.OnHandleCreated(e);
        int v = 1;
        DwmSetWindowAttribute(Handle, 20, ref v, 4);     // dark title bar to match the window
    }

    void OnGo(object sender, EventArgs e)
    {
        if (done) { if (open.Checked) App.Launch(); Close(); return; }
        go.Enabled = false; cancel.Enabled = false;
        Cursor = Cursors.WaitCursor;
        try
        {
            App.Install(desk.Checked);
            done = true;
            desk.Visible = false; cancel.Visible = false;
            open.Location = At(38, 338); open.Size = Box(320, 26);
            status.Text = "Installed. It is now in your Start menu: press the Windows key and type “AP Micro”.\r\n" +
                "To keep it on the taskbar, right-click it there and choose Pin to taskbar.";
            status.Visible = true;
            go.Text = "Finish";
        }
        catch (Exception ex)
        {
            MessageBox.Show(this, "Setup could not finish.\n\n" + ex.Message, Text, MessageBoxButtons.OK, MessageBoxIcon.Error);
            cancel.Enabled = true;
        }
        Cursor = Cursors.Default;
        go.Enabled = true;
    }
}
