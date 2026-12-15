// Every prop painter by name, so a scene item names its painter as plain data ({ paint: 'boat' }).
import * as coast from './coast.js';
import * as creatures from './creatures.js';
import * as market from './market.js';
import * as garden from './garden.js';
import * as town from './town.js';
import * as sea from './sea.js';
import * as winter from './winter.js';

export const PAINTERS = { ...coast, ...creatures, ...market, ...garden, ...town, ...sea, ...winter };
