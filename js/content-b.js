// Units 4–6 and the Graph Lab definitions.
(function () {
  'use strict';

  AP.units.push({
    n: 4, title: 'Imperfect Competition', weight: '15–22% of the exam',
    blurb: 'Firms with some control over price: how they choose it, what it costs society, and how rivals reason about one another.',
    topics: [
      { id: '4.1', title: 'Introduction to Imperfectly Competitive Markets', hero: 'Market Structures', rows: [
        { fig: ['structures'], html: `
          <p class="lede">A firm in an imperfectly competitive market faces a <b>downward-sloping</b> demand curve. To sell more it must lower its price, which gives it some power over price but also means marginal revenue is below price.</p>
          <ul class="pts">
            <li>Four structures, ordered by market power: perfect competition, monopolistic competition, oligopoly, monopoly.</li>
            <li>What separates them: the <b>number of firms</b>, whether the product is <b>differentiated</b>, and the height of <b>barriers to entry</b>.</li>
            <li>Barriers to entry include economies of scale, control of a key resource, patents and licences, and high start-up costs.</li>
            <li>All imperfect competitors produce where MR = MC and charge <b>P &gt; MC</b>, so output is below the allocatively efficient level.</li>
          </ul>` },
      ] },
      { id: '4.2', title: 'Monopoly', hero: 'Monopoly', rows: [
        { h: 'One seller, the whole market', fig: ['monopoly', { layers: ['demand', 'fixed', 'mc', 'eff', 'el'], state: { eff: 1 } }], html: `
          <p class="lede">A monopoly is the only seller of a product with no close substitutes, protected by barriers to entry. The firm's demand curve is the market demand curve.</p>
          <ul class="pts">
            <li><b>Step 1:</b> find the quantity where MR = MC. <b>Step 2:</b> go up to the demand curve for the price. <b>Step 3:</b> compare price with ATC for profit.</li>
            <li>Because P &gt; MC, the monopolist produces <b>less</b> and charges <b>more</b> than a competitive market would. The result is a <b>deadweight loss</b>.</li>
            <li>A monopolist only produces on the <b>elastic</b> part of demand, where MR is positive.</li>
            <li>Barriers keep rivals out, so economic profit can last in the long run.</li>
            <li>A <b>natural monopoly</b> has economies of scale over the whole market: one firm can serve everyone at lower average cost than two could.</li>
          </ul>
          <p class="tip">A monopolist has no supply curve: its output depends on the shape of demand, not on price alone.</p>` },
        { h: 'Why marginal revenue is below price', fig: ['mrEffect'], html: `
          <ul class="pts">
            <li>Selling one more unit has two effects on revenue. The <b>output effect</b> adds the price of the new unit. The <b>price effect</b> subtracts the price cut on every unit that was already being sold.</li>
            <li>So <b>MR &lt; P</b> at every quantity after the first.</li>
            <li>For a straight-line demand curve, MR starts at the same point and falls <b>twice as fast</b>, reaching zero at the midpoint of demand.</li>
            <li>MR &gt; 0 where demand is elastic, MR = 0 where it is unit elastic, MR &lt; 0 where it is inelastic.</li>
          </ul>` },
      ] },
      { id: '4.3', title: 'Price Discrimination', hero: 'Price Discrimination', rows: [
        { fig: ['pdTiers'], html: `
          <p class="lede">Price discrimination means selling the same good to different buyers at different prices for reasons unrelated to cost. The aim is to turn consumer surplus into profit.</p>
          <ul class="pts">
            <li>It needs three things: <b>market power</b>, a way to <b>sort buyers</b> by willingness to pay, and a way to <b>prevent resale</b>.</li>
            <li>Everyday versions: student and senior discounts, airline fares by booking date, coupons, peak pricing.</li>
            <li><b>Perfect price discrimination</b> charges every buyer their maximum willingness to pay. Then MR = D, output rises to where P = MC, consumer surplus is <b>zero</b> and there is <b>no deadweight loss</b>.</li>
            <li>Any price discrimination raises the firm's profit. Perfect discrimination also raises output to the efficient level and leaves no consumer surplus.</li>
          </ul>
          <p class="tip">Perfect price discrimination is allocatively efficient, but the whole surplus goes to the firm.</p>` },
      ] },
      { id: '4.4', title: 'Monopolistic Competition', hero: 'Monopolistic Competition', rows: [
        { fig: ['monopoly', { monoComp: true, layers: ['demand', 'fixed'], state: { A: 82, F: 500, eff: 0 } }], html: `
          <p class="lede">Many firms sell products that are similar but not identical, and anyone can enter. Each firm has a small monopoly over its own variety and competes on quality, location, style and advertising.</p>
          <ul class="pts">
            <li><b>Short run:</b> exactly like a monopoly. Produce where MR = MC, price from the demand curve, profit or loss possible.</li>
            <li><b>Long run:</b> profit attracts entrants whose varieties pull customers away, so each firm's demand shifts left (and gets more elastic) until <b>P = ATC</b> and economic profit is zero. Losses work in reverse.</li>
            <li>In long-run equilibrium demand is <b>tangent</b> to ATC on its downward-sloping part.</li>
            <li>Not allocatively efficient (P &gt; MC) and not productively efficient: the firm produces less than the output that minimises ATC. The gap is <b>excess capacity</b>.</li>
            <li>What society gets in return is variety.</li>
          </ul>` },
      ] },
      { id: '4.5', title: 'Oligopoly and Game Theory', hero: 'Game Theory', rows: [
        { fig: ['game'], html: `
          <p class="lede">An oligopoly has a few large firms behind high barriers. Each one's best move depends on what its rivals do, so they are <b>interdependent</b> and behave strategically.</p>
          <dl class="terms">
            <dt>Dominant strategy</dt><dd>The move that pays more whatever the rival does.</dd>
            <dt>Nash equilibrium</dt><dd>A pair of strategies where neither player can do better by changing its own move alone.</dd>
          </dl>
          <ul class="pts">
            <li><b>To solve a matrix:</b> hold the rival's choice fixed and mark your best reply. Repeat for each rival choice and for each player. A cell with two marks is a Nash equilibrium.</li>
            <li>Firms can raise joint profit by <b>colluding</b> to act like a monopoly (a cartel). But each has an incentive to <b>cheat</b>, so cartels tend to break down. This is the prisoner's dilemma.</li>
            <li>A game can have one equilibrium, several, or none in pure strategies.</li>
            <li>Oligopolies charge P &gt; MC and are not allocatively efficient.</li>
          </ul>
          <p class="tip">State the equilibrium as a pair of strategies and give both payoffs.</p>` },
      ] },
    ],
  });

  AP.units.push({
    n: 5, title: 'Factor Markets', weight: '10–13% of the exam',
    blurb: 'Supply and demand again, with the roles reversed: firms are the buyers and households sell their labor, land and capital.',
    topics: [
      { id: '5.1', title: 'Introduction to Factor Markets', hero: 'Derived Demand', rows: [
        { fig: ['mrpTable'], html: `
          <p class="lede">Firms want workers and machines only because customers want what they produce. Demand for a factor is <b>derived</b> from demand for the product.</p>
          <dl class="terms">
            <dt>Marginal revenue product (MRP)</dt><dd>The extra revenue from hiring one more unit of a resource. In a competitive product market, MRP = MP × P.</dd>
            <dt>Marginal resource cost (MRC)</dt><dd>The extra cost of hiring one more unit (also called marginal factor cost, MFC). For a wage taker, MRC = the wage.</dd>
          </dl>
          <ul class="pts">
            <li>The MRP curve slopes down because of diminishing marginal returns. It <b>is</b> the firm's demand curve for the factor.</li>
            <li>Factor payments: wages for labor, rent for land, interest for capital, profit for entrepreneurship.</li>
            <li>In the circular flow, households supply factors and firms demand them.</li>
          </ul>` },
      ] },
      { id: '5.2', title: 'Changes in Factor Demand and Factor Supply', hero: 'Factor Shifts', rows: [
        { fig: ['factorMarket', { mode: 'market', layers: ['price', 'prod', 'supply'], events: [
          { t: 'Product price rises', set: { pp: 2.5 }, why: 'Each worker\'s output sells for more, so MRP rises at every level of employment. Labor demand shifts right.' },
          { t: 'Product demand falls', set: { pp: 1.6 }, why: 'A lower product price lowers MRP. Labor demand shifts left.' },
          { t: 'Workers become more productive', set: { mp0: 22 }, why: 'Training or better equipment raises MP, and with it MRP. Labor demand shifts right.' },
          { t: 'A substitute input gets cheaper', set: { mp0: 15 }, why: 'Firms swap toward the cheaper input (for example automation). If that substitution effect dominates, labor demand shifts left.' },
          { t: 'More people qualify for the job', set: { sS: 20 }, why: 'Immigration, population growth or easier licensing adds workers. Labor supply shifts right.' },
          { t: 'Other jobs start paying more', set: { sS: -18 }, why: 'Workers leave for better alternatives. Labor supply to this market shifts left.' },
        ] }], html: `
          <p class="lede">The wage and the level of employment change whenever something shifts the demand for labor or its supply.</p>
          <ul class="pts">
            <li><b>Labor demand shifts</b> with the price of the product (output demand), worker productivity (technology, training, more capital per worker), and the prices of other inputs.</li>
            <li>A cheaper <b>substitute</b> input pulls demand for labor down through substitution but can push it up through lower costs and higher output. A cheaper <b>complementary</b> input raises demand for labor.</li>
            <li><b>Labor supply shifts</b> with the number of qualified workers, wages and conditions in other jobs, preferences for work versus leisure, and government rules such as licensing.</li>
            <li>A change in the <b>wage</b> itself is a movement along both curves, not a shift.</li>
          </ul>` },
      ] },
      { id: '5.3', title: 'Profit-Maximizing Behavior in Perfectly Competitive Factor Markets', hero: 'Hiring Decisions', rows: [
        { h: 'Hire until MRP = MRC', fig: ['factorMarket', { mode: 'both', layers: ['price', 'prod', 'supply', 'minwage'] }], html: `
          <p class="lede">In a perfectly competitive labor market each firm is a <b>wage taker</b>. The market sets the wage and the firm can hire as many workers as it likes at that wage.</p>
          <p class="eq">Profit-maximising hiring: MRP = MRC (= wage)</p>
          <ul class="pts">
            <li>The firm's labor supply curve is <b>horizontal</b> at the market wage, so MRC = wage.</li>
            <li>It hires every worker whose MRP is at least the wage and stops at the last one.</li>
            <li>Market labor demand is the sum of all firms' MRP curves.</li>
            <li>A <b>minimum wage</b> above equilibrium is a price floor: quantity of labor supplied exceeds quantity demanded, and the gap is unemployment.</li>
          </ul>
          <p class="tip">This is the side-by-side graph from perfect competition turned around: the market on the left sets the wage, the firm on the right chooses the quantity.</p>` },
        { h: 'The least-cost mix of inputs', fig: ['leastCost'], html: `
          <ul class="pts">
            <li>A firm that uses several inputs minimises the cost of any output by equalising <b>marginal product per dollar</b> across them.</li>
            <li>If labor gives more output per dollar than capital, shift spending toward labor. Diminishing returns then lower MP<sub>L</sub> and raise MP<sub>K</sub> until the ratios match.</li>
          </ul>
          <p class="eq">Least cost: MP<sub>L</sub> ÷ P<sub>L</sub> = MP<sub>K</sub> ÷ P<sub>K</sub></p>
          <p class="eq">Maximum profit: MRP<sub>L</sub> ÷ P<sub>L</sub> = MRP<sub>K</sub> ÷ P<sub>K</sub> = 1</p>` },
      ] },
      { id: '5.4', title: 'Monopsonistic Markets', hero: 'Monopsony', rows: [
        { fig: ['monopsony', {}], html: `
          <p class="lede">A monopsony is a market with a single buyer, such as the only large employer in a town. It faces the whole upward-sloping labor supply curve and is a <b>wage maker</b>.</p>
          <ul class="pts">
            <li>To attract one more worker it must raise the wage, and it pays that higher wage to <b>everyone</b>. So the marginal resource cost is <b>above</b> the wage: MRC lies above supply.</li>
            <li><b>Quantity:</b> hire where MRP = MRC. <b>Wage:</b> drop down to the supply curve at that quantity.</li>
            <li>Compared with a competitive labor market, a monopsony hires <b>fewer workers</b> at a <b>lower wage</b> and creates a deadweight loss.</li>
            <li>A minimum wage set between the monopsony wage and the competitive wage can raise <b>both</b> pay and employment.</li>
          </ul>
          <p class="tip">Monopsony mirrors monopoly. Monopoly: find Q where MR = MC, then go up to demand. Monopsony: find Q where MRP = MRC, then go down to supply.</p>` },
      ] },
    ],
  });

  AP.units.push({
    n: 6, title: 'Market Failure and the Role of Government', weight: '8–13% of the exam',
    blurb: 'When private markets produce too much or too little, why that happens, and which policies can move them back toward the efficient outcome.',
    topics: [
      { id: '6.1', title: 'Socially Efficient and Inefficient Market Outcomes', hero: 'Efficiency', rows: [
        { fig: ['efficiency'], html: `
          <p class="lede">An outcome is socially efficient when total economic surplus is as large as possible. That happens at the quantity where marginal social benefit equals marginal social cost.</p>
          <p class="eq">Socially optimal quantity: MSB = MSC</p>
          <ul class="pts">
            <li>If MSB &gt; MSC the good is <b>underproduced</b>; if MSC &gt; MSB it is <b>overproduced</b>. Either way there is a deadweight loss.</li>
            <li>A perfectly competitive market with no outside effects reaches this point by itself, because demand reflects MSB and supply reflects MSC.</li>
            <li><b>Market failure</b> is any situation in which the market's own equilibrium is not the efficient one: externalities, public goods, market power, and unequal information.</li>
            <li>Government policy can <i>improve</i> an inefficient outcome, which is the difference from Unit 2, where intervention in an efficient market only reduced surplus.</li>
          </ul>` },
      ] },
      { id: '6.2', title: 'Externalities', hero: 'Externalities', rows: [
        { h: 'Negative externalities', fig: ['market', { layers: ['extN', 'tax', 'quota', 'dShift', 'sShift'], state: { extCOn: 1, tax: 20 } }], html: `
          <p class="lede">An externality is a cost or benefit that falls on someone who is neither the buyer nor the seller. Because the market ignores it, the market quantity is wrong.</p>
          <ul class="pts">
            <li>With a <b>negative externality</b> (pollution, noise, congestion) the true cost to society is higher than the cost producers pay.</li>
            <li>MSC = MPC + marginal external cost, so <b>MSC lies above supply</b>.</li>
            <li>The market <b>overproduces</b>: Q<sub>market</sub> &gt; Q<sub>optimal</sub>, and the price is too low.</li>
            <li><b>Fix:</b> a per-unit (Pigouvian) tax equal to the marginal external cost makes producers face the full cost. Regulation or tradable permits can reach the same quantity.</li>
          </ul>
          <p class="tip">Switch on the tax and set it equal to the external cost: the deadweight loss vanishes.</p>` },
        { h: 'Positive externalities', fig: ['market', { layers: ['extP', 'subsidy', 'dShift', 'sShift'], state: { extBOn: 1, sub: 20 } }], html: `
          <ul class="pts">
            <li>With a <b>positive externality</b> (vaccines, education, research) society gains more than the buyer does.</li>
            <li>MSB = MPB + marginal external benefit, so <b>MSB lies above demand</b>.</li>
            <li>The market <b>underproduces</b>: Q<sub>market</sub> &lt; Q<sub>optimal</sub>.</li>
            <li><b>Fix:</b> a per-unit subsidy equal to the marginal external benefit, or direct public provision.</li>
            <li>Private solutions are possible when property rights are clear and bargaining is cheap, but with many people involved they rarely work.</li>
          </ul>
          <p class="tip">The deadweight-loss triangle always points at the socially optimal quantity.</p>` },
      ] },
      { id: '6.3', title: 'Public and Private Goods', hero: 'Public Goods', rows: [
        { h: 'Two questions sort every good', fig: ['publicMatrix'], html: `
          <p class="lede">Goods differ in whether one person's use reduces what is left for others, and in whether people who do not pay can be kept out.</p>
          <dl class="terms">
            <dt>Rival</dt><dd>One person's consumption leaves less for others.</dd>
            <dt>Excludable</dt><dd>Non-payers can be prevented from using it.</dd>
          </dl>
          <ul class="pts">
            <li><b>Private goods</b> are rival and excludable. Competitive markets can supply them efficiently when there are no externalities.</li>
            <li><b>Public goods</b> are non-rival and non-excludable. Private firms cannot charge for them, so they are underproduced.</li>
            <li><b>Common resources</b> are rival but non-excludable, and tend to be overused.</li>
          </ul>` },
        { h: 'Free riders and the demand for a public good', fig: ['publicSum'], html: `
          <ul class="pts">
            <li>A <b>free rider</b> enjoys a good without paying for it. When exclusion is impossible, everyone has that incentive, so voluntary payment falls short.</li>
            <li>Because everyone consumes the same units, the marginal social benefit of a public good is the <b>vertical</b> sum of individual marginal benefits. (For a private good, market demand is the horizontal sum.)</li>
            <li>The efficient quantity is where that summed MSB equals MC.</li>
            <li>Governments usually provide public goods and pay for them through taxes.</li>
          </ul>` },
      ] },
      { id: '6.4', title: 'The Effects of Government Intervention in Different Market Structures', hero: 'Regulation', rows: [
        { h: 'Regulating a natural monopoly', fig: ['monopoly', { layers: ['ceiling', 'subsidy', 'lump', 'tax', 'natural', 'eff'], state: { F: 1200, m: 10, c2: 0, eff: 1, sub: 20 } }], html: `
          <p class="lede">Policy changes what firms do only if it changes marginal cost or marginal revenue. Whether it helps depends on the market structure it is applied to.</p>
          <ul class="pts">
            <li><b>Socially optimal price (P = MC):</b> removes the deadweight loss. For a natural monopoly this price is below ATC, so the firm makes a loss and needs a subsidy.</li>
            <li><b>Fair-return price (P = ATC):</b> zero economic profit. Output is higher than unregulated but still below the efficient level.</li>
            <li>A <b>per-unit subsidy</b> lowers MC and can push a monopolist's output up to the efficient quantity.</li>
            <li><b>Antitrust policy</b> blocks mergers and practices that would reduce competition.</li>
          </ul>` },
        { h: 'Per-unit versus lump-sum', fig: ['pc', { mode: 'both', layers: ['tax', 'subsidy', 'lump', 'longrun', 'demand'], state: {} }], html: `
          <ul class="pts">
            <li>A <b>per-unit tax</b> raises MC, AVC and ATC, so the firm's chosen output falls in the short run. A per-unit subsidy does the opposite.</li>
            <li>A <b>lump-sum tax</b> is a fixed cost. It raises ATC and AFC but leaves MC alone, so the profit-maximising output and price do <b>not</b> change in the short run. Only profit falls.</li>
            <li>In the long run a lump-sum tax can still matter: lower profit causes exit from a competitive industry.</li>
            <li>In an efficient competitive market a per-unit tax creates deadweight loss. Where there is a negative externality or market power, the right tax or subsidy can <b>reduce</b> it.</li>
          </ul>
          <p class="tip">Ask first: does this policy change MR or MC at the current output? A lump-sum tax changes neither, so short-run output stays put. A per-unit tax changes MC; a price ceiling changes MR.</p>` },
      ] },
      { id: '6.5', title: 'Inequality', hero: 'Inequality', rows: [
        { fig: ['lorenz'], html: `
          <p class="lede">Markets reward people according to the resources they own and what those resources earn, so incomes differ. Economists measure how unevenly income or wealth is spread.</p>
          <dl class="terms">
            <dt>Lorenz curve</dt><dd>Plots the cumulative share of income against the cumulative share of households, poorest first.</dd>
            <dt>Gini coefficient</dt><dd>The area between the line of equality and the Lorenz curve, divided by the whole area under the line. 0 is perfect equality; 1 is perfect inequality.</dd>
          </dl>
          <ul class="pts">
            <li><b>Sources of inequality:</b> differences in education and skills (human capital), inherited wealth and social mobility, discrimination, market power and bargaining power, and luck.</li>
            <li><b>Progressive tax:</b> the average rate rises with income. <b>Proportional:</b> the same rate for all. <b>Regressive:</b> the average rate falls as income rises (sales taxes tend to work this way).</li>
            <li>Progressive taxes and transfer payments move the Lorenz curve toward the diagonal and lower the Gini.</li>
          </ul>` },
      ] },
    ],
  });

  /* The lab: each graph with every layer available. */
  AP.labs = [
    { id: 'market', title: 'Market', sub: 'Supply and demand with every policy, externality and trade layer', fig: ['market', { lab: true,
      layers: ['dShift', 'dEl', 'sShift', 'sEl', 'ceiling', 'floor', 'tax', 'subsidy', 'quota', 'extN', 'extP', 'trade', 'tariff', 'iquota'],
      hint: 'Drag either curve, switch on any layers, and drag the lines they add. Point at a row on the right to pick out its area.' }] },
    { id: 'competition', title: 'Perfect competition', sub: 'A market and one of its firms, short run and long run', fig: ['pc', { lab: true, mode: 'both',
      layers: ['demand', 'firms', 'fixed', 'variable', 'tax', 'subsidy', 'lump', 'longrun', 'afc', 'supply'] }] },
    { id: 'monopoly', title: 'Monopoly', sub: 'Single-price or discriminating, regulated or not', fig: ['monopoly', { lab: true,
      layers: ['demand', 'slope', 'fixed', 'mc', 'mcSlope', 'natural', 'ceiling', 'tax', 'subsidy', 'lump', 'ppd', 'eff', 'el'] }] },
    { id: 'labor', title: 'Labor market', sub: 'A competitive factor market and a wage-taking firm', fig: ['factorMarket', { lab: true, mode: 'both', layers: ['price', 'prod', 'supply', 'minwage'] }] },
    { id: 'monopsony', title: 'Monopsony', sub: 'One employer, with or without a wage floor', fig: ['monopsony', { lab: true }] },
  ];
})();
