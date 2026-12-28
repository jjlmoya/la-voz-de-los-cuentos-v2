import test from 'node:test';
import assert from 'node:assert/strict';
import {wearableRecipes} from '../apps/web/src/lib/workshop-wearables.mjs';
import {wearableSuggestions, makeWearablePattern, wearableExtraPattern} from '../apps/web/src/lib/wearable-patterns.mjs';
import {wearableMaterialList} from '../apps/web/src/lib/wearable-materials.mjs';
import {patternTiles} from '../apps/web/src/lib/cork-patterns.mjs';

test('every wearable lists measured felt, colors, tools and enough print sheets', () => {
  for (const guide of wearableRecipes) {
    for (const [circumference, bodyHeight] of [[75,45],[120,70]]) {
      const values = {circumference,bodyHeight,...wearableSuggestions(guide.patternKind,circumference,bodyHeight),
        hatStyle:guide.hatStyle,dressMotif:guide.dressMotif};
      const list = wearableMaterialList(guide, values);
      assert.match(list[0][1], /1 retal de fieltro .+ de al menos \d+ × \d+ cm/, guide.id);
      const main = makeWearablePattern(guide.patternKind,values);
      const extra = wearableExtraPattern(guide.patternKind,values);
      const count = patternTiles(main).length + (extra ? patternTiles(extra).length : 0);
      assert.ok(list.some(([icon,label]) => icon === 'paper' && label.startsWith(String(count) + ' hoja')), guide.id);
      assert.ok(list.some(([icon]) => icon === 'scissors'), guide.id);
      assert.ok(list.every(([,label]) => label && !label.includes('undefined')), guide.id);
    }
  }
});
