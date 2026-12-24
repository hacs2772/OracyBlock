// 기쁘거나 속상할 때 대화의 받아 주는 차례 (concept 11-152): 좋은 일인지 속상한 일인지 한 줄
export default function FeelNow({ step, partner }) {
  return <p className={'mx-now ch-now ' + step.feel}><span>{partner}에게</span><b>{step.feel === 'good' ? '좋은 일이에요' : '속상한 일이에요'}</b></p>;
}
