// The six scenes, in the order the journey visits them.
import harbor from './harbor.js';
import market from './market.js';
import garden from './garden.js';
import rooftops from './rooftops.js';
import reef from './reef.js';
import observatory from './observatory.js';

export const SCENES = [harbor, market, garden, rooftops, reef, observatory];

export function sceneById(id) {
  return SCENES.find((scene) => scene.id === id) ?? SCENES[0];
}
