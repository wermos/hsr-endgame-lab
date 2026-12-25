// node --test display.test.ts   (from framework/relics)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mainOf, relicLine, setOf, showFlat, showPct, showSub } from './display.ts'

// A relic as Reliquary Archiver writes it (uid 11974, Dan Heng PT's boots in archive_output-2026-12-05T22-32-53.json).
const boots = {
  _uid: '11974',
  slot: 'Feet',
  level: 15,
  mainstat: 'SPD',
  set_id: '120',
  name: 'Self-Enshrouded Recluse',
  substats: [
    { key: 'ATK', value: 38.1037928 },
    { key: 'DEF', value: 52.9219 },
    { key: 'HP_', value: 4.32 },
    { key: 'ATK_', value: 12.0959999 },
  ],
}

test('game display rule: percent truncated to 0.1, flat floored (ledger row 8)', () => {
  assert.equal(showPct(21.5999999), '21.6%') // float noise of a stored 21.6
  assert.equal(showPct(21.69), '21.6%') // truncated, not rounded
  assert.equal(showFlat(52.92), '52')
  assert.equal(showSub('SPD', 6.9), 'SPD 6')
  assert.equal(showSub('CRIT DMG_', 5.832), 'CRIT DMG 5.8%')
})

test('main stat names: HP / ATK / DEF are percentages except on Head and Hands', () => {
  assert.equal(mainOf({ mainstat: 'ATK', slot: 'Feet' }), 'ATK%')
  assert.equal(mainOf({ mainstat: 'ATK', slot: 'Hands' }), 'ATK')
  assert.equal(mainOf({ mainstat: 'HP', slot: 'Head' }), 'HP')
  assert.equal(mainOf({ mainstat: 'SPD', slot: 'Feet' }), 'SPD')
})

test('relic line: uid, slot, +level, set, main, substats, wearer (as show.mjs prints it)', () => {
  assert.equal(
    relicLine(boots, 'Dan Heng • Permansor Terrae'),
    '11974 Feet +15 Self-Enshrouded Recluse, main SPD | ATK 38, DEF 52, HP% 4.3%, ATK% 12.0% | Dan Heng • Permansor Terrae',
  )
  assert.equal(
    relicLine(boots, 'Dan Heng • Permansor Terrae', { pad: true }),
    ' 11974  Feet          +15 Self-Enshrouded Recluse            main SPD  |  ATK 38, DEF 52, HP% 4.3%, ATK% 12.0%  |  Dan Heng • Permansor Terrae',
  )
  assert.match(
    relicLine({ ...boots, level: 0, substats: boots.substats.slice(0, 3) }, 'unequipped', { extra: ' [+ ATK% 3.8% at +3]' }),
    /\| ATK 38, DEF 52, HP% 4\.3% \[\+ ATK% 3\.8% at \+3\] \| unequipped$/,
  )
  assert.equal(
    relicLine(boots, 'unequipped', { sep: ' · ' }),
    '11974 Feet +15 Self-Enshrouded Recluse, main SPD · ATK 38, DEF 52, HP% 4.3%, ATK% 12.0% · unequipped',
  )
  assert.equal(setOf({ ...boots, name: undefined }), '120')
})
