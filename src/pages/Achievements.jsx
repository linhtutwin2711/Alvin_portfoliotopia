import { useEffect, useRef, useState } from 'react'
import { moments, certs } from '../data.js'
import { usePageTitle } from '../hooks.js'
import AchievementSpiral from '../components/AchievementSpiral.jsx'
import AchievementLayer from '../components/AchievementLayer.jsx'

// the card colours, used in turn
var colorList = ['c1', 'c3', 'c2', 'c4', 'c5', 'c6']

// Makes one list from "moments" (things I did) and "certs" (credentials), both in data.js.
// Add to either list and it shows up here.
function buildItems() {
  var list = []

  for (var i = 0; i < moments.length; i++) {
    var m = moments[i]
    list.push({
      title: m.title,
      text: m.text,
      big: m.top + ' ' + m.bottom,
      kicker: 'Moment',
      type: 'Moment',
      state: 'done',
      photos: m.photos || [],
      color: colorList[list.length % colorList.length]
    })
  }

  for (var j = 0; j < certs.length; j++) {
    var c = certs[j]

    // skip a credential that is already shown as a moment (same title)
    var already = false
    for (var k = 0; k < moments.length; k++) {
      if (moments[k].title === c.title) { already = true }
    }
    if (already) { continue }

    var text = c.by
    var big = c.tag
    if (c.state === 'now') { text = c.by + '. I am working on this right now.' }
    if (c.state === 'locked') {
      text = c.by + '. A level I have not unlocked yet.'
      big = '???'
    }
    list.push({
      title: c.title,
      text: text,
      big: big,
      kicker: c.by,
      type: 'Credential',
      state: c.state,
      photos: [],
      color: colorList[list.length % colorList.length]
    })
  }
  return list
}

var items = buildItems()

function Achievements() {
  usePageTitle('Achievements - Lin Htut Win Alvin')

  var [layers, setLayers] = useState([])      // the open full-screen pages (2 for a moment while the next colour grows)
  var [closing, setClosing] = useState(false)
  var nextId = useRef(1)
  var timers = useRef([])

  // run something later, and clean up if the page is left
  function later(fn, ms) {
    timers.current.push(setTimeout(fn, ms))
  }
  useEffect(function () {
    var list = timers.current
    return function () {
      for (var i = 0; i < list.length; i++) {
        clearTimeout(list[i])
      }
    }
  }, [])

  function openItem(index, x, y) {
    setClosing(false)
    setLayers([{ id: nextId.current, index: index, x: x, y: y }])
    nextId.current = nextId.current + 1
  }

  function goNext(x, y) {
    if (layers.length === 0 || closing) { return }
    var top = layers[layers.length - 1]
    var newIndex = (top.index + 1) % items.length
    var layer = { id: nextId.current, index: newIndex, x: x, y: y }
    nextId.current = nextId.current + 1
    setLayers(layers.concat([layer]))
    // when the new colour has covered the screen, remove the old page underneath
    later(function () {
      setLayers(function (l) {
        return l.slice(-1)
      })
    }, 1000)
  }

  function closeItem() {
    if (closing) { return }
    setClosing(true)
    later(function () {
      setLayers([])
      setClosing(false)
    }, 750)
  }

  // the page(s) that cover the screen when an achievement is open
  var pages = []
  for (var i = 0; i < layers.length; i++) {
    var l = layers[i]
    var item = items[l.index]
    var nextItem = items[(l.index + 1) % items.length]
    pages.push(
      <AchievementLayer key={l.id} item={item} nextItem={nextItem} x={l.x} y={l.y}
        closing={closing} isTop={i === layers.length - 1}
        onClose={closeItem} onNext={goNext} />
    )
  }

  return (
    <main className="ac-main">
      <AchievementSpiral items={items} paused={layers.length > 0} onOpen={openItem} />
      {pages}
    </main>
  )
}

export default Achievements
