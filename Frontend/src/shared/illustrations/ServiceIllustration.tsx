import { useId } from 'react'
import type { IllustrationKey } from '@/shared/api/types'
import { cx } from '@/shared/lib/cx'
import { SpotDefs } from './SpotDefs'
import { ChangeSpot, PointsSpot, RefundSpot, SeatSpot } from './spotsHelp'
import { BusinessSpot, FamilySpot, SeniorSpot } from './spotsPeople'
import { BaggageSpot, FlightSpot, HotelSpot, PlanningSpot } from './spotsTravel'

const SPOTS: Record<IllustrationKey, (props: { id: string }) => React.ReactElement> = {
  flight: FlightSpot,
  points: PointsSpot,
  change: ChangeSpot,
  refund: RefundSpot,
  hotel: HotelSpot,
  seat: SeatSpot,
  baggage: BaggageSpot,
  planning: PlanningSpot,
  family: FamilySpot,
  business: BusinessSpot,
  senior: SeniorSpot,
}

type ServiceIllustrationProps = { name: IllustrationKey; className?: string; title?: string }

/** Original spot illustrations, one per service. Decorative unless a title is passed. */
export function ServiceIllustration({ name, className, title }: ServiceIllustrationProps) {
  const id = useId().replace(/:/g, '')
  const Spot = SPOTS[name]
  return (
    <svg viewBox="0 0 160 160" className={cx('ill h-auto w-full overflow-visible', className)} role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true} aria-label={title}>
      <SpotDefs id={id} />
      <Spot id={id} />
    </svg>
  )
}
