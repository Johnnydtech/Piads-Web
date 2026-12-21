import type { Metadata } from 'next'
import { GENERATOR_SHARE_IMAGE } from '@/lib/brand'
import { JsonLd, graph, breadcrumbs } from '@/components/seo/json-ld'
import { SITE_URL } from '@/lib/site'
import { WelcomeBookGenerator } from './generator'
import styles from './generator.module.css'

const PATH = '/airbnb-welcome-book-generator'

export const metadata: Metadata = {
  title: 'Airbnb TV Welcome Screen & Free Welcome Book Generator',
  description:
    'Preview a personalized TV welcome for your rental. Pair a TV with PiAds Guest or download a free printable welcome book with local favorites.',
  alternates: { canonical: PATH },
  openGraph: {
    title: 'Free Airbnb Welcome Book Generator',
    description: 'Preview your rental on TV, set up PiAds Guest and download a free PDF with house details and local recommendations.',
    url: PATH,
    type: 'website',
    siteName: 'PiAds',
    images: [GENERATOR_SHARE_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Free Airbnb Welcome Book Generator',
    description: 'Preview your rental on TV, set up PiAds Guest and download a free PDF with house details and local recommendations.',
    images: [GENERATOR_SHARE_IMAGE],
  },
}

export default function WelcomeBookGeneratorPage() {
  return (
    <div className={styles.page}>
      <JsonLd
        data={graph(
          breadcrumbs([
            { name: 'Home', path: '/' },
            { name: 'Airbnb welcome book generator', path: PATH },
          ]),
          {
            '@type': 'WebApplication',
            name: 'Airbnb Welcome Book Generator',
            url: `${SITE_URL}${PATH}`,
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web',
            isAccessibleForFree: true,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            publisher: { '@id': `${SITE_URL}/#organization` },
          }
        )}
      />

      <WelcomeBookGenerator />
    </div>
  )
}
