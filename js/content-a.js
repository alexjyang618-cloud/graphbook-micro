// Units 1–3: notes and the figure that goes with each block.
(function () {
  'use strict';
  const MKT = ['dShift', 'sShift'];

  AP.units.push({
    n: 1, title: 'Basic Economic Concepts', weight: '12–15% of the exam',
    blurb: 'Resources are limited and wants are not. Everything else in the course grows out of how people choose under that constraint.',
    topics: [
      { id: '1.1', title: 'Scarcity', hero: 'Scarcity', rows: [
        { h: 'Limited resources, unlimited wants', fig: ['factors'], html: `
          <p class="lede">Scarcity means there are not enough resources to produce everything people want. It is permanent, it applies to rich and poor alike, and it forces every person, firm and government to choose.</p>
          <ul class="pts">
            <li><b>Economic resources</b> (factors of production) come in four kinds: land, labor, capital and entrepreneurship. Each earns its owner a payment: rent, wages, interest, profit.</li>
            <li><b>Scarcity is not a shortage.</b> A shortage exists only at a particular price and disappears once the price is free to rise. Scarcity never goes away.</li>
            <li><b>Microeconomics</b> studies the choices of individual households, firms and markets. Macroeconomics studies the economy as a whole.</li>
            <li><b>Positive</b> statements describe what is and can be tested. <b>Normative</b> statements say what ought to be.</li>
          </ul>` },
        { h: 'Trade-offs and opportunity cost', fig: ['oppCost'], html: `
          <p class="lede">Choosing one thing means giving up others. The <b>opportunity cost</b> of a choice is the value of the single next best alternative you gave up.</p>
          <ul class="pts">
            <li><b>Trade-offs</b> are all the alternatives passed over. Opportunity cost counts only the best of them.</li>
            <li>It includes money spent <i>and</i> anything else given up, such as time or income you could have earned.</li>
            <li>A rational decision-maker chooses the option whose benefit is at least as large as its opportunity cost.</li>
          </ul>
          <p class="tip">On the exam, opportunity cost is never the sum of every rejected option.</p>` },
      ] },
      { id: '1.2', title: 'Resource Allocation and Economic Systems', hero: 'Economic Systems', rows: [
        { fig: ['systems'], html: `
          <p class="lede">Because of scarcity, every society has to answer three questions: what to produce, how to produce it, and who gets it. An economic system is the set of rules that answers them.</p>
          <dl class="terms">
            <dt>Command economy</dt><dd>The government owns resources and planners decide output and distribution.</dd>
            <dt>Market economy</dt><dd>Private owners decide, guided by prices and the profit motive. Property rights and voluntary exchange do the coordinating.</dd>
            <dt>Mixed economy</dt><dd>Markets do most of the allocating, with government stepping in to tax, regulate, redistribute and supply public goods.</dd>
          </dl>
          <ul class="pts">
            <li>In a market, <b>prices are signals</b>. A rising price tells producers to make more and buyers to economise, with nobody in charge.</li>
            <li><b>Incentives</b> matter: people respond to changes in costs and benefits.</li>
          </ul>` },
      ] },
      { id: '1.3', title: 'Production Possibilities Curve', hero: 'The PPC', rows: [
        { fig: ['ppc'], html: `
          <p class="lede">The PPC shows every combination of two goods an economy can produce when it uses all its resources and current technology efficiently.</p>
          <ul class="pts">
            <li><b>On the curve</b>: efficient. <b>Inside</b>: attainable but inefficient (unemployed or misallocated resources). <b>Outside</b>: unattainable for now.</li>
            <li>The <b>slope</b> is the opportunity cost of the good on the horizontal axis.</li>
            <li><b>Bowed out</b> (concave): increasing opportunity cost, because resources are not equally suited to both goods. <b>Straight line</b>: constant opportunity cost.</li>
            <li>The curve <b>shifts out</b> with more or better resources or better technology: economic growth. An advance in one industry pivots the curve along that axis only.</li>
            <li>Producing more <b>capital goods</b> today shifts the curve further out tomorrow.</li>
          </ul>
          <p class="eq">Per-unit opportunity cost = units given up ÷ units gained</p>
          <p class="tip">A recession moves the economy to a point inside the curve. It does not shift the curve.</p>` },
      ] },
      { id: '1.4', title: 'Comparative Advantage and Trade', hero: 'Comparative Advantage', rows: [
        { fig: ['compAdv'], html: `
          <p class="lede">Trade lets people and countries consume beyond their own PPC. What matters is not who is best at everything, but who gives up the least to make each good.</p>
          <dl class="terms">
            <dt>Absolute advantage</dt><dd>Producing more with the same resources, or the same output with fewer.</dd>
            <dt>Comparative advantage</dt><dd>Producing at a lower opportunity cost. This is the basis for trade.</dd>
            <dt>Terms of trade</dt><dd>The rate at which one good exchanges for another. Both sides gain when it lies between their two opportunity costs.</dd>
          </dl>
          <ul class="pts">
            <li>Each party should <b>specialise</b> in the good for which it has the comparative advantage, then trade.</li>
            <li><b>Output table</b> (units per day): the cost of one X is Y ÷ X. “Other goes over.”</li>
            <li><b>Input table</b> (hours per unit): the cost of one X is hours for X ÷ hours for Y. “Other goes under.”</li>
            <li>One party can hold the absolute advantage in both goods, but never the comparative advantage in both.</li>
          </ul>` },
      ] },
      { id: '1.5', title: 'Cost-Benefit Analysis', hero: 'Costs & Benefits', rows: [
        { fig: ['costBenefit'], html: `
          <p class="lede">A rational choice compares the total benefit of an action with its total opportunity cost, counting costs that never show up as a payment.</p>
          <dl class="terms">
            <dt>Explicit costs</dt><dd>Money actually paid out: tuition, tickets, rent.</dd>
            <dt>Implicit costs</dt><dd>What you give up without paying: wages you could have earned, interest your savings would have made.</dd>
            <dt>Sunk costs</dt><dd>Costs already paid that cannot be recovered. They are the same whatever you do next, so they should be ignored.</dd>
          </dl>
          <ul class="pts">
            <li>Total economic cost = explicit + implicit costs.</li>
            <li><b>Utility</b> is the satisfaction a choice brings. People are assumed to maximise it; firms maximise profit.</li>
          </ul>` },
      ] },
      { id: '1.6', title: 'Marginal Analysis and Consumer Choice', hero: 'Marginal Analysis', rows: [
        { h: 'Thinking at the margin', fig: ['marginal'], html: `
          <p class="lede">Most decisions are not all-or-nothing. The question is whether to do a little more or a little less, and the answer comes from comparing marginal benefit with marginal cost.</p>
          <ul class="pts">
            <li><b>Marginal benefit (MB)</b>: the extra benefit from one more unit. It usually falls as you do more.</li>
            <li><b>Marginal cost (MC)</b>: the extra cost of one more unit. It usually rises.</li>
            <li>Keep going while MB &gt; MC. Stop where <b>MB = MC</b>: that quantity maximises total net benefit.</li>
          </ul>
          <p class="eq">Optimal quantity: MB = MC</p>` },
        { h: 'Utility maximisation', fig: ['utilMax'], html: `
          <p class="lede">A consumer with a fixed income spreads it across goods so that the last dollar spent on each one buys the same extra satisfaction.</p>
          <ul class="pts">
            <li><b>Total utility</b> rises as you consume more, but <b>marginal utility</b> falls: the law of diminishing marginal utility.</li>
            <li>Compare goods by <b>marginal utility per dollar</b>, MU ÷ P, never by MU alone.</li>
            <li>If MU<sub>x</sub>/P<sub>x</sub> &gt; MU<sub>y</sub>/P<sub>y</sub>, buy more X and less Y. As you do, MU<sub>x</sub> falls and MU<sub>y</sub> rises until they balance.</li>
          </ul>
          <p class="eq">MU<sub>x</sub> ÷ P<sub>x</sub> = MU<sub>y</sub> ÷ P<sub>y</sub>, with all income spent</p>` },
      ] },
    ],
  });

  AP.units.push({
    n: 2, title: 'Supply and Demand', weight: '20–25% of the exam',
    blurb: 'How buyers and sellers settle on a price, how responsive they are when it changes, and what happens when government steps in.',
    topics: [
      { id: '2.1', title: 'Demand', hero: 'Demand', rows: [
        { fig: ['market', { state: { only: 'D', probe: 50 }, layers: ['dShift'], eventsTitle: 'Shift the curve', events: [
          { t: 'Income rises · normal good', set: { dS: 16 }, why: 'With more income people buy more at every price. Demand shifts right.' },
          { t: 'Income rises · inferior good', set: { dS: -16 }, why: 'With more income people switch to something better. Demand for the inferior good shifts left.' },
          { t: 'A substitute gets cheaper', set: { dS: -16 }, why: 'Buyers switch to the cheaper substitute. Demand for this good shifts left.' },
          { t: 'A complement gets cheaper', set: { dS: 16 }, why: 'People buy more of the complement and want more of this good to go with it. Demand shifts right.' },
          { t: 'The good comes into fashion', set: { dS: 18 }, why: 'A change in tastes raises willingness to pay. Demand shifts right.' },
          { t: 'Buyers expect a higher price soon', set: { dS: 14 }, why: 'People buy now to beat the increase. Demand shifts right today.' },
          { t: 'More buyers arrive', set: { dS: 16 }, why: 'Market demand is the sum of individual demands, so more buyers shifts it right.' },
        ] }], html: `
          <p class="lede">The law of demand: other things equal, when the price of a good rises, the quantity demanded falls. The demand curve slopes down.</p>
          <ul class="pts">
            <li><b>Why it slopes down:</b> the <i>substitution effect</i> (other goods become relatively cheaper), the <i>income effect</i> (a higher price shrinks purchasing power) and <i>diminishing marginal utility</i>.</li>
            <li>A change in the good's own <b>price</b> causes a movement <b>along</b> the curve: a change in <i>quantity demanded</i>.</li>
            <li>A change in anything else <b>shifts</b> the curve: a change in <i>demand</i>.</li>
            <li><b>Determinants:</b> tastes, income (normal vs. inferior goods), prices of related goods (substitutes and complements), expectations, number of buyers.</li>
            <li>Market demand is the <b>horizontal sum</b> of individual demand curves.</li>
          </ul>
          <p class="tip">“Demand increases” always means the whole curve moves right. Price never shifts its own curve.</p>` },
      ] },
      { id: '2.2', title: 'Supply', hero: 'Supply', rows: [
        { fig: ['market', { state: { only: 'S', probe: 50 }, layers: ['sShift'], eventsTitle: 'Shift the curve', events: [
          { t: 'Input prices rise', set: { sS: -16 }, why: 'Each unit costs more to make, so less is offered at every price. Supply shifts left.' },
          { t: 'Technology improves', set: { sS: 16 }, why: 'More output from the same inputs lowers cost. Supply shifts right.' },
          { t: 'More sellers enter', set: { sS: 16 }, why: 'Market supply is the sum of all firms\' supply, so entry shifts it right.' },
          { t: 'Per-unit tax on producers', set: { sS: -14 }, why: 'A tax acts like an extra cost on every unit. Supply shifts left (up by the tax).' },
          { t: 'Subsidy to producers', set: { sS: 14 }, why: 'A subsidy offsets part of the cost of every unit. Supply shifts right.' },
          { t: 'Sellers expect a higher price soon', set: { sS: -12 }, why: 'Firms hold stock back to sell later. Supply shifts left today.' },
          { t: 'Another product becomes more profitable', set: { sS: -14 }, why: 'Producers switch resources to the alternative. Supply of this good shifts left.' },
        ] }], html: `
          <p class="lede">The law of supply: other things equal, when the price of a good rises, the quantity supplied rises. The supply curve slopes up, because higher prices cover the rising cost of making more.</p>
          <ul class="pts">
            <li>A change in the good's own <b>price</b> moves producers <b>along</b> the curve: a change in <i>quantity supplied</i>.</li>
            <li>A change in a determinant <b>shifts</b> the curve: a change in <i>supply</i>.</li>
            <li><b>Determinants:</b> input prices, technology, number of sellers, taxes and subsidies, expectations, prices of other goods the firm could make, government regulation.</li>
            <li>An increase in supply is a shift <b>right</b>, which on the graph looks like “down”.</li>
          </ul>
          <p class="tip">Anything that raises the cost of production shifts supply left.</p>` },
      ] },
      { id: '2.3', title: 'Price Elasticity of Demand', hero: 'Elasticity of Demand', rows: [
        { h: 'Measuring responsiveness', fig: ['elastic2', { kind: 'D' }], html: `
          <p class="lede">Price elasticity of demand measures how strongly quantity demanded responds to a change in price.</p>
          <p class="eq">E<sub>d</sub> = |%ΔQ<sub>d</sub> ÷ %ΔP|</p>
          <p class="eq">Midpoint: %Δ = (new − old) ÷ average of the two</p>
          <ul class="pts">
            <li>E<sub>d</sub> &gt; 1 <b>elastic</b> · E<sub>d</sub> = 1 <b>unit elastic</b> · E<sub>d</sub> &lt; 1 <b>inelastic</b>.</li>
            <li><b>Total revenue test:</b> if price and total revenue move in opposite directions, demand is elastic. If they move together, it is inelastic. If revenue does not change, unit elastic.</li>
            <li>Elasticity is <b>not slope</b>. On a straight-line demand curve the slope is constant, but demand is elastic on the upper half and inelastic on the lower half. Total revenue peaks at the midpoint.</li>
          </ul>` },
        { h: 'The five cases and what drives them', fig: ['elasticCases'], html: `
          <ul class="pts">
            <li><b>More elastic</b> when the good has many close substitutes, is a luxury, takes a large share of income, or buyers have more time to adjust.</li>
            <li><b>Less elastic</b> when it is a necessity with few substitutes, cheap relative to income, or the time horizon is short.</li>
            <li><b>Perfectly inelastic</b> demand is vertical: quantity does not respond at all.</li>
            <li><b>Perfectly elastic</b> demand is horizontal: any price rise loses every sale.</li>
          </ul>
          <p class="tip">A firm that wants more revenue should raise price if demand is inelastic and cut it if demand is elastic.</p>` },
      ] },
      { id: '2.4', title: 'Price Elasticity of Supply', hero: 'Elasticity of Supply', rows: [
        { fig: ['elastic2', { kind: 'S' }], html: `
          <p class="lede">Price elasticity of supply measures how strongly quantity supplied responds to a change in price. Its sign is positive.</p>
          <p class="eq">E<sub>s</sub> = %ΔQ<sub>s</sub> ÷ %ΔP</p>
          <ul class="pts">
            <li>E<sub>s</sub> &gt; 1 elastic · E<sub>s</sub> = 1 unit elastic · E<sub>s</sub> &lt; 1 inelastic.</li>
            <li><b>Time</b> is the main determinant. Supply is close to fixed in the immediate market period, more elastic in the short run, most elastic in the long run.</li>
            <li>Supply is also more elastic when inputs are easy to obtain, firms have spare capacity, and goods can be stored.</li>
            <li>There is no total revenue test for supply: price and revenue always move together.</li>
          </ul>` },
      ] },
      { id: '2.5', title: 'Other Elasticities', hero: 'Other Elasticities', rows: [
        { fig: ['elasticOther'], html: `
          <p class="lede">The same idea measures how demand responds to income and to the prices of other goods. Here the <b>sign</b> carries the meaning, so keep it.</p>
          <p class="eq">Income: E<sub>I</sub> = %ΔQ<sub>d</sub> ÷ %Δincome</p>
          <ul class="pts">
            <li>E<sub>I</sub> &gt; 0 <b>normal good</b> (above 1 a luxury, between 0 and 1 a necessity).</li>
            <li>E<sub>I</sub> &lt; 0 <b>inferior good</b>.</li>
          </ul>
          <p class="eq">Cross-price: E<sub>AB</sub> = %ΔQ<sub>d</sub> of A ÷ %ΔP of B</p>
          <ul class="pts">
            <li>E<sub>AB</sub> &gt; 0 <b>substitutes</b>: B gets dearer, people buy more A.</li>
            <li>E<sub>AB</sub> &lt; 0 <b>complements</b>: B gets dearer, people buy less A.</li>
            <li>E<sub>AB</sub> = 0 unrelated goods.</li>
          </ul>` },
      ] },
      { id: '2.6', title: 'Market Equilibrium and Consumer and Producer Surplus', hero: 'Equilibrium & Surplus', rows: [
        { fig: ['market', { layers: MKT, dragCurves: true, ghost: false, hint: 'The area between the two curves, out to the quantity traded, is the total gain from trade. At the competitive equilibrium it is as large as it can be.' }], html: `
          <p class="lede">Equilibrium is the price at which quantity demanded equals quantity supplied. At that price the market clears: no shortage, no surplus.</p>
          <dl class="terms">
            <dt>Consumer surplus</dt><dd>What buyers were willing to pay minus what they paid. The area under demand and above the price.</dd>
            <dt>Producer surplus</dt><dd>What sellers received minus the lowest price they would have accepted. The area above supply and below the price.</dd>
            <dt>Total (economic) surplus</dt><dd>Consumer surplus + producer surplus.</dd>
          </dl>
          <ul class="pts">
            <li>A competitive market in equilibrium <b>maximises total surplus</b>. It is allocatively efficient: every unit whose benefit exceeds its cost is produced.</li>
            <li>With straight lines each surplus is a triangle: ½ × base × height.</li>
          </ul>` },
      ] },
      { id: '2.7', title: 'Market Disequilibrium and Changes in Equilibrium', hero: 'Disequilibrium', rows: [
        { h: 'Shortage and surplus', fig: ['market', { state: { probeOn: 1, probe: 30, areas: 0 }, probeBtn: true, layers: [] }], html: `
          <p class="lede">Whenever the price is not at equilibrium, the plans of buyers and sellers do not match, and the price is pushed back.</p>
          <ul class="pts">
            <li><b>Price too low</b> → quantity demanded exceeds quantity supplied → <b>shortage</b> → price rises.</li>
            <li><b>Price too high</b> → quantity supplied exceeds quantity demanded → <b>surplus</b> → price falls.</li>
            <li>As price adjusts, both sides move <i>along</i> their curves until the gap closes.</li>
          </ul>` },
        { h: 'When curves shift', fig: ['market', { layers: MKT, shiftTable: true, state: { areas: 0 } }], html: `
          <ul class="pts">
            <li><b>Demand up</b>: price ↑ quantity ↑. <b>Demand down</b>: price ↓ quantity ↓.</li>
            <li><b>Supply up</b>: price ↓ quantity ↑. <b>Supply down</b>: price ↑ quantity ↓.</li>
            <li><b>Both shift at once</b>: one of the two outcomes is certain and the other is <b>indeterminate</b>, because the two shifts pull it in opposite directions.</li>
          </ul>
          <p class="tip">For a double shift, draw each shift on its own, note what it does to P and Q, then compare. Where the two disagree, write “indeterminate”.</p>` },
      ] },
      { id: '2.8', title: 'The Effects of Government Intervention in Markets', hero: 'Government Intervention', rows: [
        { h: 'Price ceilings and floors', fig: ['market', { layers: ['ceiling', 'floor', 'dShift', 'sShift'], state: { ceilOn: 1 } }], html: `
          <p class="lede">A price control only matters if it stops the market from reaching equilibrium. Then it creates a persistent gap and destroys some of the gains from trade.</p>
          <ul class="pts">
            <li>A <b>binding price ceiling</b> is set <b>below</b> equilibrium (rent control). Result: a shortage, lower quantity traded, deadweight loss.</li>
            <li>A <b>binding price floor</b> is set <b>above</b> equilibrium (minimum wage, farm supports). Result: a surplus, lower quantity traded, deadweight loss.</li>
            <li>The quantity actually exchanged is always the <b>smaller</b> of quantity demanded and quantity supplied.</li>
            <li>Controls redistribute surplus: a ceiling moves some from sellers to the buyers who still get the good; a floor does the reverse.</li>
          </ul>
          <p class="tip">Ceiling below, floor above. A ceiling above equilibrium or a floor below it has no effect.</p>` },
        { h: 'Taxes, subsidies and who really pays', fig: ['market', { layers: ['tax', 'subsidy', 'dEl', 'sEl'], state: { taxOn: 1 } }], html: `
          <ul class="pts">
            <li>A <b>per-unit tax</b> drives a wedge between the price buyers pay and the price sellers keep. Quantity falls, government collects tax × quantity, and the lost trades are a <b>deadweight loss</b>.</li>
            <li><b>Tax incidence</b> does not depend on who hands over the money. The side that is <b>less elastic</b> bears more of the burden, because it has fewer ways to escape.</li>
            <li>The more elastic either curve, the larger the fall in quantity and the larger the deadweight loss for a given tax.</li>
            <li>A <b>per-unit subsidy</b> is a tax in reverse: buyers pay less, sellers receive more, quantity rises past the efficient level, and the cost to taxpayers exceeds the gain to the market.</li>
          </ul>
          <p class="tip">Flatten or steepen each curve and watch the burden split and the size of the hatched triangle.</p>` },
        { h: 'Quotas, and stacking policies', fig: ['market', { layers: ['quota', 'ceiling', 'floor', 'tax', 'subsidy', 'dShift', 'dEl', 'sShift', 'sEl'], state: { quotaOn: 1 }, areasToggle: true }], html: `
          <ul class="pts">
            <li>A <b>quota</b> limits the quantity that may be sold. If it binds, supply is cut off at the quota, buyers bid the price up, and the units no longer traded are a deadweight loss.</li>
            <li>With a quota alone, the gap between the price buyers pay and the cost of the last unit is a rent that goes to whoever holds the right to sell.</li>
            <li>When it binds, each of these policies reduces total surplus in a market that was efficient to begin with. Unit 6 shows when intervention can <i>raise</i> it.</li>
          </ul>
          <p class="tip">This graph carries every layer. Switch on several at once to see which constraint actually binds.</p>` },
      ] },
      { id: '2.9', title: 'International Trade and Public Policy', hero: 'Trade & Tariffs', rows: [
        { fig: ['market', { layers: ['trade', 'tariff', 'iquota', 'dShift', 'sShift'], tradeOnly: true, state: { trade: 1 } }], html: `
          <p class="lede">When a country opens to trade, the domestic price moves to the world price. The country is too small to affect that price, so it can buy or sell any amount at it.</p>
          <ul class="pts">
            <li><b>World price below domestic equilibrium</b> → the country <b>imports</b>. Consumers gain, domestic producers lose, and total surplus rises.</li>
            <li><b>World price above domestic equilibrium</b> → the country <b>exports</b>. Producers gain, consumers lose, and total surplus rises.</li>
            <li>A <b>tariff</b> is a tax on imports. It raises the domestic price, cuts imports, helps domestic producers, raises revenue, and creates two deadweight-loss triangles.</li>
            <li>An <b>import quota</b> limits the quantity of imports. It raises the price in the same way, but the revenue becomes a rent for licence holders instead of going to the government.</li>
          </ul>
          <p class="tip">Imports = quantity demanded − domestic quantity supplied, read at the price in force.</p>` },
      ] },
    ],
  });

  AP.units.push({
    n: 3, title: 'Production, Cost, and the Perfect Competition Model', weight: '22–25% of the exam',
    blurb: 'From what workers add to output, to what output costs, to how a price-taking firm decides how much to make and whether to stay in business.',
    topics: [
      { id: '3.1', title: 'The Production Function', hero: 'Production', rows: [
        { fig: ['prod'], html: `
          <p class="lede">The production function relates inputs to output. In the short run at least one input, usually capital, is fixed, so the firm can only change output by changing labor.</p>
          <dl class="terms">
            <dt>Total product (TP)</dt><dd>Total output.</dd>
            <dt>Marginal product (MP)</dt><dd>The extra output from one more worker: ΔTP ÷ ΔL.</dd>
            <dt>Average product (AP)</dt><dd>Output per worker: TP ÷ L.</dd>
          </dl>
          <ul class="pts">
            <li><b>Law of diminishing marginal returns:</b> as more of a variable input is added to a fixed input, its marginal product eventually falls.</li>
            <li>Three stages: MP rising (specialisation), MP falling but positive (diminishing returns), MP negative (TP falls).</li>
            <li>TP is at its maximum when MP = 0.</li>
            <li>MP cuts AP at AP's maximum. When MP &gt; AP the average rises; when MP &lt; AP it falls.</li>
          </ul>` },
      ] },
      { id: '3.2', title: 'Short-Run Production Costs', hero: 'Short-Run Costs', rows: [
        { h: 'Seven cost measures', fig: ['costs'], html: `
          <p class="lede">Short-run costs split into fixed costs, which do not change with output, and variable costs, which do.</p>
          <p class="eq">TC = TFC + TVC</p>
          <p class="eq">AFC = TFC ÷ Q · AVC = TVC ÷ Q · ATC = TC ÷ Q = AFC + AVC</p>
          <p class="eq">MC = ΔTC ÷ ΔQ = ΔTVC ÷ ΔQ</p>
          <ul class="pts">
            <li><b>MC</b> falls at first, then rises, because of diminishing marginal returns.</li>
            <li>MC crosses <b>AVC and ATC at their minimum points</b>.</li>
            <li><b>AFC</b> always falls as output rises, so the gap between ATC and AVC narrows.</li>
            <li>A change in <b>fixed cost</b> shifts ATC and AFC only. A change in <b>variable cost</b> shifts MC, AVC and ATC.</li>
          </ul>` },
        { h: 'Where the cost curves come from', fig: ['prodCost'], html: `
          <ul class="pts">
            <li>Cost curves are the production function turned upside down. When each new worker adds <b>more</b> output, each extra unit costs <b>less</b>.</li>
            <li>With a constant wage: <b>MC = wage ÷ MP</b> and <b>AVC = wage ÷ AP</b>.</li>
            <li>So MC is at its minimum where MP is at its maximum, and AVC is at its minimum where AP is at its maximum.</li>
          </ul>
          <p class="tip">If a question changes only fixed cost (rent, a licence fee, a lump-sum tax), MC does not move, so the profit-maximising output does not change.</p>` },
      ] },
      { id: '3.3', title: 'Long-Run Production Costs', hero: 'Long-Run Costs', rows: [
        { fig: ['lratc'], html: `
          <p class="lede">In the long run every input is variable, so there are no fixed costs. The firm can choose any plant size, and the long-run average total cost curve shows the lowest cost of producing each output.</p>
          <ul class="pts">
            <li><b>Economies of scale:</b> LRATC falls as output grows. Sources: specialisation, bulk purchasing, spreading large set-up costs.</li>
            <li><b>Constant returns to scale:</b> LRATC is flat.</li>
            <li><b>Diseconomies of scale:</b> LRATC rises, mostly from the difficulty of managing a very large organisation.</li>
            <li><b>Minimum efficient scale</b> is the smallest output at which LRATC reaches its lowest level.</li>
          </ul>
          <p class="tip">Do not confuse the two U-shapes. Short-run ATC turns up because of diminishing marginal returns; LRATC turns up because of diseconomies of scale.</p>` },
      ] },
      { id: '3.4', title: 'Types of Profit', hero: 'Types of Profit', rows: [
        { fig: ['profitTypes'], html: `
          <p class="lede">Accountants and economists measure profit differently, because economists count the opportunity cost of resources the owner already has.</p>
          <p class="eq">Accounting profit = total revenue − explicit costs</p>
          <p class="eq">Economic profit = total revenue − explicit costs − implicit costs</p>
          <ul class="pts">
            <li>Economic profit is always <b>less than or equal to</b> accounting profit.</li>
            <li><b>Zero economic profit</b> is a <b>normal profit</b>: the owner earns exactly what the next best use of their time and money would pay.</li>
            <li>Positive economic profit attracts new firms. Negative economic profit drives firms out, even if the accounts show a gain.</li>
          </ul>` },
      ] },
      { id: '3.5', title: 'Profit Maximization', hero: 'Profit Maximization', rows: [
        { fig: ['pc', { mode: 'firm', layers: ['price'], state: { chooseQ: 1, qSel: 5, P: 38 } }], html: `
          <p class="lede">Every firm, in every market structure, maximises profit by producing the quantity at which marginal revenue equals marginal cost.</p>
          <p class="eq">Profit-maximising rule: MR = MC</p>
          <ul class="pts">
            <li><b>MR &gt; MC</b>: the next unit adds more to revenue than to cost. Produce more.</li>
            <li><b>MR &lt; MC</b>: the last unit cost more than it brought in. Produce less.</li>
            <li>If no whole unit gives MR = MC exactly, produce the last unit for which MR ≥ MC.</li>
            <li>On the totals graph, profit is the vertical gap between TR and TC. It is widest where the two curves have the same slope, which is the same condition.</li>
          </ul>
          <p class="eq">Profit = TR − TC = (P − ATC) × Q</p>` },
      ] },
      { id: '3.6', title: 'Firms’ Short-Run Decisions to Produce and Long-Run Decisions to Enter or Exit', hero: 'Shut Down or Exit', rows: [
        { fig: ['pc', { mode: 'firm', layers: ['price', 'supply', 'fixed'], state: { P: 24, sup: 1 } }], html: `
          <p class="lede">A firm making a loss has two different questions to answer: whether to keep producing today, and whether to stay in the industry at all.</p>
          <ul class="pts">
            <li><b>Short run:</b> fixed costs must be paid either way, so only variable costs matter. Produce if <b>P ≥ minimum AVC</b>; <b>shut down</b> if P &lt; AVC. A shut-down firm loses exactly its fixed cost.</li>
            <li>Between AVC and ATC the firm runs at a loss but loses less than its fixed cost, so it keeps producing.</li>
            <li>The firm's <b>short-run supply curve</b> is its MC curve above minimum AVC.</li>
            <li><b>Long run:</b> all costs are avoidable. <b>Exit</b> if P &lt; ATC; <b>enter</b> if P &gt; ATC.</li>
          </ul>
          <p class="tip">Shut-down compares price with AVC. Exit compares price with ATC. Drag the price line through both thresholds.</p>` },
      ] },
      { id: '3.7', title: 'Perfect Competition', hero: 'Perfect Competition', rows: [
        { fig: ['pc', { mode: 'both', layers: ['demand', 'firms', 'longrun', 'fixed', 'variable'], state: { dA: 12 } }], html: `
          <p class="lede">Many small firms sell an identical product with free entry and exit. No firm can influence the price, so each is a <b>price taker</b> facing a horizontal demand curve at the market price.</p>
          <p class="eq">For the firm: P = MR = D = AR</p>
          <ul class="pts">
            <li>The market sets the price; the firm chooses quantity where <b>P = MC</b>.</li>
            <li><b>Short run:</b> profit if P &gt; ATC, loss if P &lt; ATC.</li>
            <li><b>Long run:</b> profit attracts entry, market supply shifts right and price falls. Losses cause exit, supply shifts left and price rises. Adjustment stops at <b>zero economic profit</b>.</li>
            <li><b>Long-run equilibrium:</b> P = MC = minimum ATC. That is <b>allocatively efficient</b> (P = MC) and <b>productively efficient</b> (lowest possible ATC).</li>
            <li>Long-run industry supply is horizontal in a <b>constant-cost</b> industry, upward-sloping in an <b>increasing-cost</b> industry (entry bids up input prices) and downward-sloping in a <b>decreasing-cost</b> industry.</li>
          </ul>
          <p class="tip">Always draw the two graphs side by side with the price line running across both.</p>` },
      ] },
    ],
  });
})();
