import { data } from './data';
import { formatDate } from './i18n';
import { adsense, alerts } from './config';
import { Page } from './components/Shell';

const ext = 'font-semibold text-flag underline-offset-4 hover:underline';

export default function Privacy() {
  const ads = Boolean(adsense.client);
  return (
    <Page crumbs={[{ name: 'Home', href: '/' }, { name: 'Privacy', href: '/privacy' }]}>
        <h1 className="font-cond text-5xl font-black uppercase italic leading-[0.9] sm:text-7xl">Privacy</h1>
        <p className="mt-4 text-muted">Last updated {formatDate(data.updated)}</p>

        <div className="mt-10 space-y-8 leading-relaxed [&_h2]:mb-2 [&_h2]:font-cond [&_h2]:text-2xl [&_h2]:font-black [&_h2]:uppercase [&_h2]:italic [&_p]:text-muted">
          <section>
            <h2>What this site collects</h2>
            <p>
              {alerts.enabled
                ? 'F1 Contracts has no accounts or newsletters. The only personal information it asks for is your email address, and only if you sign up for contract alerts (below). Everything else that is collected comes from the services below.'
                : 'F1 Contracts has no accounts, forms or newsletters, and does not ask you for any personal information. What is collected comes from the services below.'}
            </p>
          </section>

          <section>
            <h2>Email</h2>
            <p>
              If you email{' '}
              <a className={ext} href="mailto:hi@f1-contracts.com">
                hi@f1-contracts.com
              </a>
              , we use your address and message only to reply to you. We do not add you to any list or share your address.
            </p>
          </section>

          {alerts.enabled && (
            <section>
              <h2>Email alerts</h2>
              <p>
                If you sign up for contract alerts, we store your email address, the driver, team or topic you follow, your
                language and the time and IP address of the sign-up (to stop abuse). Nothing is sent until you confirm by
                clicking the link in the first email. We use your address only to send these alerts, which go out through{' '}
                <a className={ext} href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener">
                  Resend
                </a>
                , and the list is stored with Cloudflare. Every email has a link to unsubscribe, which deletes your address
                at once; unconfirmed sign-ups are deleted after seven days. To have your data removed, email{' '}
                <a className={ext} href="mailto:hi@f1-contracts.com">
                  hi@f1-contracts.com
                </a>
                .
              </p>
            </section>
          )}

          <section>
            <h2>Analytics</h2>
            <p>
              We use Cloudflare Web Analytics to count visits and see which pages are read. It does not use cookies, does not
              track you across sites and does not collect personal data. See{' '}
              <a className={ext} href="https://www.cloudflare.com/web-analytics/" target="_blank" rel="noopener">
                Cloudflare Web Analytics
              </a>
              .
            </p>
          </section>

          <section>
            <h2>Advertising</h2>
            {ads ? (
              <>
                <p>
                  Ads on this site are served by Google AdSense. Google and its partners may use cookies and similar
                  technology to show ads based on your visits to this and other websites, and to measure how ads perform.
                </p>
                <p className="mt-3">
                  If you visit from the EEA, the UK or Switzerland, you are asked for consent before personalised ads are
                  shown. You can change your choice at any time with the privacy link Google shows at the bottom of the page.
                  You can also turn off personalised ads in{' '}
                  <a className={ext} href="https://myadcenter.google.com/" target="_blank" rel="noopener">
                    My Ad Center
                  </a>
                  . Read{' '}
                  <a className={ext} href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">
                    how Google uses information from sites that use its services
                  </a>
                  .
                </p>
              </>
            ) : (
              <p>This site does not currently show ads.</p>
            )}
          </section>

          <section>
            <h2>Fonts and hosting</h2>
            <p>
              Fonts are served from this site, so no font service receives your IP address. The site is hosted on Cloudflare,
              which processes standard request data such as IP addresses to deliver and protect the site.
            </p>
          </section>

          <section>
            <h2>Changes</h2>
            <p>If this policy changes, the date at the top of this page is updated.</p>
          </section>
        </div>
    </Page>
  );
}
