import { CheckIcon } from './Icons.jsx'

// Foto del grupo: solo aparece cuando se ha metido el código
export default function GroupPhoto({ src, label, onError }) {
  return (
    <div className="group-photo-wrap">
      <img
        className="group-photo"
        src={src}
        alt="ziztubizian"
        onError={onError}
      />
      <img className="bolt bolt-tr" src="rayo.png" alt="" />
      <span className="photo-pill">
        <CheckIcon size={11} />
        {label}
      </span>
    </div>
  )
}
