import { useRef } from 'react'

// A list of rows. Hover a row: the colour sweeps in and a small
// preview card follows your mouse.
function HoverList({ items, onPick }) {
  var preview = useRef(null)

  // the text to show is stored on the row in data-text
  function showPreview(e) {
    preview.current.textContent = e.currentTarget.getAttribute('data-text')
    preview.current.classList.add('on')
  }

  function hidePreview() {
    preview.current.classList.remove('on')
  }

  // clicking a row (if the page gave us onPick) opens it
  function clickRow(e) {
    if (onPick) {
      var index = parseInt(e.currentTarget.getAttribute('data-index'))
      onPick(index, e.clientX, e.clientY)
    }
  }

  function movePreview(e) {
    preview.current.style.transform = 'translate(' + (e.clientX + 24) + 'px, ' + (e.clientY + 24) + 'px)'
  }

  var rows = []
  for (var i = 0; i < items.length; i++) {
    var m = items[i]
    rows.push(
      <li className="hl-row fade" key={i} data-text={m.text} data-index={i}
        onMouseEnter={showPreview} onMouseLeave={hidePreview} onMouseMove={movePreview} onClick={clickRow}>
        <span className="hl-num">{'0' + (i + 1)}</span>
        <span className="hl-title">{m.title}</span>
        <span className="hl-tag">{m.big}</span>
      </li>
    )
  }

  return (
    <>
      <ul className="hl-list">{rows}</ul>
      <div className="hl-preview" ref={preview} aria-hidden="true"></div>
    </>
  )
}

export default HoverList
