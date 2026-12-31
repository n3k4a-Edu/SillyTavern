import { test, expect } from '@playwright/test';
import { testSetup } from './frontent-test-utils.js';

test.describe('Character tag attributes on messages', () => {
    test.beforeEach(testSetup.awaitST);

    /**
     * Renders a message of a character with the given tags and returns its tag attributes.
     * @param {import('@playwright/test').Page} page
     * @param {string[]} names Tag names
     */
    async function getTagAttributes(page, names) {
        return await page.evaluate(async (names) => {
            const { tags, tag_map, applyCharacterTagsToMessageDivs } = await import('./scripts/tags.js');
            const avatar = 'tag-attributes-test.png';
            const added = names.map((name, i) => ({ id: `tag-attributes-test-${i}`, name }));
            const message = document.createElement('div');
            message.className = 'mes';
            message.setAttribute('mesid', '99999');
            message.innerHTML = `<div class="avatar"><img src="/thumbnail?type=avatar&file=${avatar}"></div>`;

            tags.push(...added);
            tag_map[avatar] = added.map(x => x.id);
            document.getElementById('chat').append(message);
            try {
                applyCharacterTagsToMessageDivs({ mesIds: 99999 });
                return message.getAttributeNames().filter(x => x.startsWith('data-char-tag-'));
            } finally {
                message.remove();
                delete tag_map[avatar];
                tags.splice(tags.length - added.length, added.length);
            }
        }, names);
    }

    test('a tag in any script gets its own attribute', async ({ page }) => {
        const result = await getTagAttributes(page, ['アニメ', '奇幻', 'Русский йод', '판타지', 'فانتازيا', 'हिंदी']);

        expect(result).toEqual([
            'data-char-tag-アニメ',
            'data-char-tag-奇幻',
            'data-char-tag-русский-йод',
            'data-char-tag-판타지',
            'data-char-tag-فانتازيا',
            'data-char-tag-हिंदी',
        ]);
    });

    test('Latin names keep their attributes', async ({ page }) => {
        const result = await getTagAttributes(page, ['Sci-Fi', 'Élève 2', 'slow_burn', '18+']);

        expect(result).toEqual(['data-char-tag-sci-fi', 'data-char-tag-eleve-2', 'data-char-tag-slow-burn', 'data-char-tag-18']);
    });
});
