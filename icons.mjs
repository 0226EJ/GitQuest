const paths={
  flag:'M5 21V4c4-4 10 4 15 0v11c-6 4-10-4-15 0',
  terminal:'m4 5 7 7-7 7m9-1h7',
  code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  game:'M8 6h8q4 0 5 5l1 6q0 4-3 3l-4-4H9l-4 4q-3 1-3-3l1-6q1-5 5-5ZM6 11h4M8 9v4m7-1h.3M18 10h.3',
  book:'M12 6C9 4 6 3 2 4v15q5-1 10 1 5-2 10-1V4q-5-1-10 2v14',
  sound:'M11 4 5 9H2v6h3l6 5zM15 9q3 3 0 6M18 5q7 7 0 14',
  mute:'M11 4 5 9H2v6h3l6 5zm5 5 6 6m0-6-6 6',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 0 1 6 0c0 2-3 2.5-3 5m0 3h.01',
  trophy:'M7 4h10v6a5 5 0 0 1-10 0zm10 2h4v2q0 4-4 4M7 6H3v2q0 4 4 4m5 3v5m-4 1h8',
  shield:'M12 2q4 3 9 3v6q0 7-9 11-9-4-9-11V5q5 0 9-3Zm-4 10 3 3 5-6',
  bulb:'M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4H9zm1 4h4',
  reset:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  shrink:'M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4',
  folder:'M3 5q0-1 1-1h5l2 3h9q1 0 1 1v11q0 1-1 1H4q-1 0-1-1z',
  folders:'M8 4h4l2 2h7v12H7V4zM3 8v13h14',
  box:'M3 13h5l2 3h4l2-3h5M3 13l3-8h12l3 8v7H3z',
  layers:'m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5',
  branch:'M6 3v12M9 18a3 3 0 1 1-6 0 3 3 0 1 1 6 0Zm12-12a3 3 0 1 1-6 0 3 3 0 1 1 6 0ZM18 9q0 9-9 9',
  cloud:'M6 18a4.5 4.5 0 0 1-.2-9 6.5 6.5 0 0 1 12.6 1 4 4 0 0 1-.4 8Z',
  history:'M3 10a9 9 0 1 1 2 8M3 4v6h6m3-3v6l3 2',
  check:'m5 12 4 4 10-10',
  x:'m6 6 12 12M6 18 18 6',
  info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9h.01',
  menu:'M3 6h18M3 12h18M3 18h18',
  pencil:'m4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zm10-10 4 4',
  screen:'M3 4h18v13H3zM12 17v4m-4 0h8',
  plus:'M12 4v16M4 12h16',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  list:'M9 6h12M9 12h12M9 18h12M3 6h.5M3 12h.5M3 18h.5',
  keyboard:'M2 5h20v14H2zM6 9h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M6 12h.1m3.9 0h.1m3.9 0h.1m3.9 0h.1M8 15h8',
  file:'M5 3h9l5 5v13H5zM14 3v6h5',
  dot:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18',
  commit:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM2 12h5m10 0h5',
}
export function icon(name,n=18){
  return `<svg aria-hidden="true" class="ico i-${name}" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
}
export const pixelFlag='<svg width="19" height="19" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M2 1h2v1h5v1h4V2h2v7h-2v1H9V9H4v6H2z"/></svg>'
export const alien=`<svg viewBox="0 0 15 12" class="alien" fill="currentColor" aria-hidden="true" shape-rendering="crispEdges"><path d="M3 0h1v1H3zm8 0h1v1h-1zM4 1h1v1H4zm6 0h1v1h-1zM3 3h2V2h5v1h2v1h1v1h1v1h1v4h-2V8h-1v2H3V8H2v2H0V6h1V5h1V4h1zM3 10v1H1v1h3v-2zm9 0v1h2v1h-3v-2z"/><path fill="#10131d" d="M4 5h2v2H4zm5 0h2v2H9zM6 8h3v1H6z"/></svg>`
export function fileIcon(name){
  if(name.endsWith('.js'))return '<span class="jsIcon">JS</span>'
  if(/\.(html|css)$/.test(name)){
    const html=name.endsWith('.html')
    return `<svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true"><path fill="${html?'#fa693c':'#4c9bff'}" d="M1 1h16l-1.5 16L9 19l-6.5-2z"/><path fill="none" stroke="white" stroke-width="1.6" d="${html?'M13 5H5l.5 4H12l-.4 4-2.6 1-2.7-1-.1-1.6':'M5 5h8l-1 8-3 1-3-1-.2-1.5M6 9h6'}"/></svg>`
  }
  return icon('file',17)
}
