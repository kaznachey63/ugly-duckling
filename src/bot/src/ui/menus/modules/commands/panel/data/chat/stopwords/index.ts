import main from './main';
import view from './view';
import create from './create';
import importMenu from './import';
import exportMenu from './export';
import result from './result';

export default {
    ...main,
    ...view,
    ...create,
    ...importMenu,
    ...exportMenu,
    ...result
};