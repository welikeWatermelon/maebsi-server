import type { SpareOutfit } from '../outfits/domain/spare-outfit.js';
import { SpareOutfitsService } from '../outfits/spare-outfits.service.js';
import { runCommand } from './run-command.js';

const USAGE =
  '사용법: npm run spares -- create-winter | list | approve <id> [id...]';
const [command, ...imageIds] = process.argv.slice(2);

await runCommand(async (app) => {
  const spares = app.get(SpareOutfitsService, { strict: false });
  if (command === 'create-winter') {
    const created = await spares.createWinterSet();
    console.log(
      `${created.length}장을 만들었습니다. 확인한 뒤 approve로 승인해 주세요.`,
    );
  } else if (command === 'list') {
    for (const spare of await spares.list()) console.log(formatSpare(spare));
  } else if (command === 'approve' && imageIds.length > 0) {
    console.log(`${await spares.approve(imageIds)}장을 승인했습니다.`);
  } else {
    console.log(USAGE);
    process.exitCode = 1;
  }
});

function formatSpare({
  isApproved,
  imageId,
  category,
  weatherKey,
  outfit,
}: SpareOutfit): string {
  const names = outfit.map((item) => item.name).join(', ');
  return `${isApproved ? '승인' : '대기'}  ${imageId}  ${category} ${weatherKey}  ${names}`;
}
