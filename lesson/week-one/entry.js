import * as lab from '../watershed/src/index.js'
import { mount } from './src/kit.js'
import { extend } from './src/rain.js'
mount(() => extend(lab))
