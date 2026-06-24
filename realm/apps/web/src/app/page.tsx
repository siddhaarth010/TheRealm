import Link from "next/link";
import styles from "./page.module.css";

export default function LandingPage() {
  return (
    <div className={`${styles.landing} texture-grain`}>
      {/* ---- Navigation ---- */}
      <nav className={styles.nav}>
        <div className={styles.navInner}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>️</span>
            <span className={styles.logoText}>REALM</span>
          </div>
          <div className={styles.navLinks}>
            <a href="#features" className={styles.navLink}>Features</a>
            <a href="#how-it-works" className={styles.navLink}>How It Works</a>
            <a href="#pricing" className={styles.navLink}>Pricing</a>
            <Link href="/login" className={styles.navLink} style={{ marginRight: '10px' }}>
              Log In
            </Link>
            <Link href="/signup" className={`btn btn--primary ${styles.navCta}`}>
              Start Your Campaign
            </Link>
          </div>
        </div>
      </nav>

      {/* ---- Hero Section ---- */}
      <section className={styles.hero}>
        <div className={styles.heroGlow} />
        <div className={styles.heroContent}>
          <div className={styles.heroBadge}>
            <span className={styles.heroBadgeDot} />
            Now in Beta — Free for Everyone
          </div>
          <h1 className={styles.heroTitle}>
            Play D&D with Friends.
            <span className={styles.heroHighlight}> No Books. No Experience.</span>
          </h1>
          <p className={styles.heroSubtitle}>
            REALM is the all-in-one TTRPG platform that gets your group from
            &ldquo;I want to try D&D&rdquo; to rolling dice together — in under 2 hours.
            No rulebooks. No tab-switching. No prior experience needed.
          </p>
          <div className={styles.heroCtas}>
            <Link href="/signup" className="btn btn--primary btn--lg">
              Create Your First Campaign
            </Link>
            <a href="#how-it-works" className="btn btn--secondary btn--lg">
              Watch Demo
              <span style={{ marginLeft: '4px' }}>▶</span>
            </a>
          </div>
          <div className={styles.heroStats}>
            <div className={styles.heroStat}>
              <span className={styles.heroStatNumber}>2 hrs</span>
              <span className={styles.heroStatLabel}>Zero to first session</span>
            </div>
            <div className={styles.heroStatDivider} />
            <div className={styles.heroStat}>
              <span className={styles.heroStatNumber}>1 app</span>
              <span className={styles.heroStatLabel}>Everything you need</span>
            </div>
            <div className={styles.heroStatDivider} />
            <div className={styles.heroStat}>
              <span className={styles.heroStatNumber}>Free</span>
              <span className={styles.heroStatLabel}>For all players</span>
            </div>
          </div>
        </div>

        {/* Animated dice */}
        <div className={styles.heroDice}>
          <div className={`${styles.die} ${styles.dieD20}`}>
            <span>20</span>
          </div>
          <div className={`${styles.die} ${styles.dieD12}`}>
            <span>12</span>
          </div>
          <div className={`${styles.die} ${styles.dieD8}`}>
            <span>8</span>
          </div>
        </div>
      </section>

      {/* ---- Problem Section ---- */}
      <section className={styles.problem}>
        <div className="container">
          <h2 className={styles.sectionTitle}>
            Playing D&D Online Shouldn&apos;t Require a CS Degree
          </h2>
          <p className={styles.sectionSubtitle}>
            Today&apos;s groups juggle 4–6 separate apps just to play one session.
            Discord for voice. Roll20 for maps. D&D Beyond for sheets. Spotify for music.
            A browser full of rulebook tabs. Sound familiar?
          </p>
          <div className={styles.problemGrid}>
            <div className={styles.problemCard}>
              <div className={styles.problemIcon}></div>
              <h3>1,000 Pages of Rules</h3>
              <p>D&D&apos;s core rules span three books. Even the Starter Set demands 96 pages before you can play.</p>
            </div>
            <div className={styles.problemCard}>
              <div className={styles.problemIcon}></div>
              <h3>Nobody Wants to DM</h3>
              <p>60–70% of new groups disband because no one will accept the 5-hour prep burden of being the Dungeon Master.</p>
            </div>
            <div className={styles.problemCard}>
              <div className={styles.problemIcon}></div>
              <h3>Tab-Switching Hell</h3>
              <p>DMs run sessions across a dozen tabs — monster stats, maps, notes, music. The software eclipses the game.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---- Features Section ---- */}
      <section id="features" className={styles.features}>
        <div className="container">
          <h2 className={styles.sectionTitle}>
            One App. Everything You Need.
          </h2>
          <p className={styles.sectionSubtitle}>
            REALM replaces your entire TTRPG tool stack with a single, beautiful application.
          </p>

          <div className={styles.featureList}>
            <div className={styles.feature}>
              <div className={styles.featureIcon}></div>
              <div className={styles.featureContent}>
                <h3>Guided Character Creation</h3>
                <p>
                  Answer a 5-minute personality quiz — &ldquo;Do you charge in headfirst
                  or hang back and plan?&rdquo; — and get a complete character, beautifully
                  presented as a shareable card. No rulebook required.
                </p>
                <span className="badge badge--accent">15 min • Zero jargon</span>
              </div>
            </div>

            <div className={styles.feature}>
              <div className={styles.featureIcon}>️</div>
              <div className={styles.featureContent}>
                <h3>Live Battle Maps</h3>
                <p>
                  Drop an image, get an instant grid overlay. Drag tokens, reveal fog of war,
                  and track initiative — all in real-time. Your players see it instantly on
                  their phones.
                </p>
                <span className="badge badge--accent">Desktop DM • Mobile players</span>
              </div>
            </div>

            <div className={styles.feature}>
              <div className={styles.featureIcon}></div>
              <div className={styles.featureContent}>
                <h3>3D Animated Dice</h3>
                <p>
                  Tap your sword on your character sheet. Watch physics-driven dice tumble
                  across a shared tray. Natural 20? The whole table sees the glow. Rolls
                  auto-calculate — no mental math.
                </p>
                <span className="badge badge--accent">≤500ms • Shared dice tray</span>
              </div>
            </div>

            <div className={styles.feature}>
              <div className={styles.featureIcon}></div>
              <div className={styles.featureContent}>
                <h3>Rules at Your Fingertips</h3>
                <p>
                  Tap any game term — &ldquo;Frightened,&rdquo; &ldquo;Spell Slot,&rdquo;
                  &ldquo;Saving Throw&rdquo; — and get a plain-English explanation instantly.
                  Toggle between &ldquo;Simple&rdquo; and &ldquo;Full SRD&rdquo; for every rule.
                </p>
                <span className="badge badge--accent">Context-aware • Zero Googling</span>
              </div>
            </div>

            <div className={styles.feature}>
              <div className={styles.featureIcon}></div>
              <div className={styles.featureContent}>
                <h3>Homebrew Made Easy</h3>
                <p>
                  Create custom monsters, items, and spells with simple forms — not CSS nightmares.
                  Our CR calculator tells you if your dragon is too deadly before your players find
                  out the hard way.
                </p>
                <span className="badge badge--homebrew">SRD-based CR estimation</span>
              </div>
            </div>

            <div className={styles.feature}>
              <div className={styles.featureIcon}></div>
              <div className={styles.featureContent}>
                <h3>World Maps with Azgaar Integration</h3>
                <p>
                  Import your Azgaar Fantasy Map Generator world and pin locations, NPCs,
                  and session history directly to the map. Zoom from continent to tavern.
                </p>
                <span className="badge badge--accent">MIT-licensed • Open source</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---- How It Works ---- */}
      <section id="how-it-works" className={styles.howItWorks}>
        <div className="container">
          <h2 className={styles.sectionTitle}>
            From &ldquo;Let&apos;s Try D&D&rdquo; to Rolling Dice in 4 Steps
          </h2>

          <div className={styles.steps}>
            <div className={styles.step}>
              <div className={styles.stepNumber}>1</div>
              <h3>Create a Campaign</h3>
              <p>Pick a name, choose a vibe (epic? silly? horror?), and get an invite link. 30 seconds.</p>
            </div>
            <div className={styles.stepConnector}>→</div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>2</div>
              <h3>Friends Join & Build Characters</h3>
              <p>Share the link. Your friends take a personality quiz and get a character in 15 minutes. No rulebook.</p>
            </div>
            <div className={styles.stepConnector}>→</div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>3</div>
              <h3>Set Expectations</h3>
              <p>The app runs a Session Zero: everyone votes on tone, safety boundaries, and schedule. Aligned from day one.</p>
            </div>
            <div className={styles.stepConnector}>→</div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>4</div>
              <h3>Play Your First Session</h3>
              <p>The guided tutorial encounter walks the DM through combat step-by-step. Progressive UI shows only what matters.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---- Pricing Section ---- */}
      <section id="pricing" className={styles.pricing}>
        <div className="container">
          <h2 className={styles.sectionTitle}>Free for Players. Always.</h2>
          <p className={styles.sectionSubtitle}>
            Players never pay. DMs get a free tier that covers everything for your first campaign.
          </p>

          <div className={styles.pricingGrid}>
            <div className={`${styles.pricingCard}`}>
              <div className={styles.pricingHeader}>
                <h3>Free</h3>
                <div className={styles.pricingPrice}>
                  <span className={styles.pricingAmount}>$0</span>
                  <span className={styles.pricingPeriod}>forever</span>
                </div>
              </div>
              <p className={styles.pricingDescription}>
                Everything players need. DMs get 1 campaign to try it out.
              </p>
              <ul className={styles.pricingFeatures}>
                <li> Unlimited campaign membership</li>
                <li> Full character creation (quiz + manual)</li>
                <li> Live session participation</li>
                <li> 3D dice rolling</li>
                <li> Full rules reference</li>
                <li> 1 campaign as DM</li>
                <li> 3 homebrew items</li>
              </ul>
              <Link href="/signup" className="btn btn--secondary btn--lg w-full">
                Get Started Free
              </Link>
            </div>

            <div className={`${styles.pricingCard} ${styles.pricingCardFeatured}`}>
              <div className={styles.pricingBadge}>Most Popular</div>
              <div className={styles.pricingHeader}>
                <h3>DM License</h3>
                <div className={styles.pricingPrice}>
                  <span className={styles.pricingAmount}>$7.99</span>
                  <span className={styles.pricingPeriod}>/month</span>
                </div>
              </div>
              <p className={styles.pricingDescription}>
                Unlimited campaigns, unlimited homebrew, and pro DM tools.
              </p>
              <ul className={styles.pricingFeatures}>
                <li> Everything in Free</li>
                <li> Unlimited campaigns as DM</li>
                <li> Unlimited homebrew content</li>
                <li> CR Calculator with analysis</li>
                <li> Unlimited map uploads (20MB each)</li>
                <li> 5GB cloud storage</li>
                <li> NPC archetype templates (30+)</li>
                <li> Session recaps & campaign timeline</li>
                <li> Priority support</li>
              </ul>
              <Link href="/signup" className="btn btn--primary btn--lg w-full">
                Start DM License
              </Link>
              <p className={styles.pricingNote}>
                Or $59.99/year (save 37%)
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---- CTA Section ---- */}
      <section className={styles.cta}>
        <div className="container text-center">
          <h2 className={styles.ctaTitle}>
            Your Next Adventure Starts Here
          </h2>
          <p className={styles.ctaSubtitle}>
            Stop fighting your tools. Start telling your story.
          </p>
          <Link href="/signup" className="btn btn--primary btn--lg">
            Create Your First Campaign — Free
          </Link>
        </div>
      </section>

      {/* ---- Footer ---- */}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <span className={styles.logoIcon}></span>
            <span className={styles.logoText}>REALM</span>
            <p className={styles.footerTagline}>
              The all-in-one TTRPG platform for beginners and homebrew DMs.
            </p>
          </div>
          <div className={styles.footerLinks}>
            <div className={styles.footerColumn}>
              <h4>Product</h4>
              <a href="#features">Features</a>
              <a href="#pricing">Pricing</a>
              <a href="#how-it-works">How It Works</a>
            </div>
            <div className={styles.footerColumn}>
              <h4>Legal</h4>
              <a href="/privacy">Privacy Policy</a>
              <a href="/terms">Terms of Service</a>
            </div>
            <div className={styles.footerColumn}>
              <h4>Community</h4>
              <a href="https://discord.gg" target="_blank" rel="noopener noreferrer">Discord</a>
              <a href="https://reddit.com" target="_blank" rel="noopener noreferrer">Reddit</a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer">Twitter</a>
            </div>
          </div>
        </div>
        <div className={styles.footerBottom}>
          <p>© 2026 REALM. All rights reserved.</p>
          <p className={styles.footerAttribution}>
            Built with passion for the TTRPG community. Powered by{" "}
            <a href="https://github.com/Azgaar/Fantasy-Map-Generator" target="_blank" rel="noopener noreferrer">
              Azgaar FMG
            </a>{" "}
            (MIT License). Game content licensed under{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">
              CC-BY-4.0
            </a>{" "}
            from Wizards of the Coast SRD 5.1.
          </p>
        </div>
      </footer>
    </div>
  );
}
