import { useState } from 'react'
import { Brands } from './components/Brands'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Pens } from './components/Pens'
import { Sell } from './components/Sell'
import { SellDialog } from './components/SellDialog'
import { ANY_PRICE, DEFAULT_FILTERS, type Filters } from './lib/constants'
import { usePens } from './lib/usePens'

export default function App() {
  const { catalog, retry } = usePens()
  const [selling, setSelling] = useState(false)
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)

  // Picking a brand shows all of its pens, whatever price range was set before.
  const pickBrand = (brand: string) => {
    setFilters(f => ({ ...f, brand, price: ANY_PRICE }))
    document.getElementById('pens')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <>
      <Header onSell={() => setSelling(true)} />
      <main>
        <Hero onSell={() => setSelling(true)} />
        <Brands pens={catalog.status === 'ready' ? catalog.pens : []} onPick={pickBrand} />
        <Pens catalog={catalog} retry={retry} filters={filters} setFilters={setFilters} />
        <Sell onSell={() => setSelling(true)} />
      </main>
      <Footer onSell={() => setSelling(true)} />
      <SellDialog open={selling} onClose={() => setSelling(false)} />
    </>
  )
}
