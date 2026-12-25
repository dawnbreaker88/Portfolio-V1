import { useCard } from '../useCardMachine'
import { Guilloche } from './Guilloche'
import { Links } from './Links'
import { Signature } from './Signature'

export function CardFront({ live }: { live: boolean }) {
  const { config } = useCard()
  return (
    <div className="face-inner front-inner" inert={!live}>
      <Guilloche variant="front" />
      <div className="front-head">
        <Signature />
        <div className="who">
          <p className="who-name">{config.name}</p>
          <p className="who-line">{config.line}</p>
        </div>
      </div>
      <Links />
    </div>
  )
}
