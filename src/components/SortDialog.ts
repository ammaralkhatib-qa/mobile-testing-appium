import { $ } from '@wdio/globals';
import { TIMEOUTS } from '../screens/BaseScreen.js';
import { byA11y } from '../support/selectors.js';

export type SortOption = 'nameAsc' | 'nameDesc' | 'priceAsc' | 'priceDesc';

const OPTION_LOCATORS: Record<SortOption, string> = {
  nameAsc: byA11y('Ascending order by name'),
  nameDesc: byA11y('Descending order by name'),
  priceAsc: byA11y('Ascending order by price'),
  priceDesc: byA11y('Descending order by price'),
};

/** "Sort by" dialog opened from the header. Selecting an option closes it. */
class SortDialog {
  async choose(option: SortOption): Promise<void> {
    const item = $(OPTION_LOCATORS[option]);
    await item.waitForDisplayed({ timeout: TIMEOUTS.element });
    await item.click();
    await item.waitForDisplayed({ reverse: true, timeout: TIMEOUTS.element });
  }
}

export const sortDialog = new SortDialog();
