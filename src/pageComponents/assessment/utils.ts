import imgMascotAmazing from '~/assets/images/mascot/amazing.png'
import imgMascotKeepItUp from '~/assets/images/mascot/keep_it_up.png'
import imgMascotNiceTry from '~/assets/images/mascot/nice_try.png'
import imgMascotOops from '~/assets/images/mascot/oops.png'
import imgMascotSpeakUp from '~/assets/images/mascot/speak_up.png'
import imgMascotWellDone from '~/assets/images/mascot/well_done.png'
import imgMascotYouShine from '~/assets/images/mascot/you_shine.png'

export const mascotScoreDefn = {
  AMAZING: { img: imgMascotAmazing, min: 91, max: 100, level: 4 },
  WELL_DONE: { img: imgMascotWellDone, min: 71, max: 90, level: 3 },
  KEEP_IT_UP: { img: imgMascotKeepItUp, min: 61, max: 70, level: 2 },
  NICE_TRY: { img: imgMascotNiceTry, min: 51, max: 60, level: 1 },
  OOPS: { img: imgMascotOops, min: 0, max: 50, level: 0 },
}

export const getMascotByScore = (score: number) => {
  const scoreInt = Math.floor(score)
  return Object.values(mascotScoreDefn).find(
    ({ min, max }) => scoreInt >= min && scoreInt <= max,
  )
}

export const getMascotByLevel = (level: number) => {
  return Object.values(mascotScoreDefn).find(({ level: l }) => l === level)
}
