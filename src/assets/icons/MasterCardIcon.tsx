import { SVGProps } from 'react'

type Props = SVGProps<SVGSVGElement>

export default function MasterCardIcon(props: Props) {
  return (
    <svg
      width="27"
      height="16"
      viewBox="0 0 27 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M7.85832 15.7166C12.1983 15.7166 15.7166 12.1983 15.7166 7.85832C15.7166 3.51829 12.1983 0 7.85832 0C3.51829 0 0 3.51829 0 7.85832C0 12.1983 3.51829 15.7166 7.85832 15.7166Z"
        fill="#EA001B"
      />
      <path
        d="M19.0844 15.7166C23.4244 15.7166 26.9427 12.1983 26.9427 7.85832C26.9427 3.51829 23.4244 0 19.0844 0C14.7444 0 11.2261 3.51829 11.2261 7.85832C11.2261 12.1983 14.7444 15.7166 19.0844 15.7166Z"
        fill="#FFA200"
        fillOpacity="0.8"
      />
    </svg>
  )
}
