import React from 'react';
import Footer from '@theme-original/Footer';
import FooterLayout from '@theme/Footer/Layout';
import FooterCopyright from '@theme/Footer/Copyright';
import Link from '@docusaurus/Link';
import { useThemeConfig } from '@docusaurus/theme-common';
import { useIsGameRoute } from '../../utils';

function GameFooter(): React.JSX.Element | null {
  const { footer } = useThemeConfig();
  if (!footer) {
    return null;
  }

  return (
    <FooterLayout
      style={footer.style}
      // Game pages hide the blog's footer links, but the privacy policy must stay reachable.
      links={
        <div className="text--center">
          <Link className="footer__link-item" to="/privacy">
            개인정보처리방침
          </Link>
        </div>
      }
      logo={null}
      copyright={footer.copyright && <FooterCopyright copyright={footer.copyright} />}
    />
  );
}

export default function FooterWrapper(): React.JSX.Element | null {
  return useIsGameRoute() ? <GameFooter /> : <Footer />;
}
