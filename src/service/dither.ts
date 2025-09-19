import { palette, applyPalette, utils, applyPaletteSync, image } from 'image-q';
import { PNG } from 'pngjs';
import fs from 'node:fs';
import sharp from 'sharp';

let img = sharp('./in.jpg');

const process = async () => {
  //   img.toFile('./tmp2.png');
  await img.resize({ width: 480, height: 800 }).png().ensureAlpha().toFile('./tmp1.png');
  img = sharp('./tmp1.png');
  const { width, height, hasAlpha, channels } = await img.metadata();

  const bf = await img.raw().toBuffer();

  console.log(width, height, channels, bf.length);
  const container = utils.PointContainer.fromBuffer(bf, width, height);

  const p = new utils.Palette();
  //   const p = buildPaletteSync([container], { colors: 2 });

  p.add(utils.Point.createByRGBA(0, 0, 0, 1));
  p.add(utils.Point.createByRGBA(255, 255, 255, 1));
  p.add(utils.Point.createByRGBA(255, 0, 0, 1));
  p.add(utils.Point.createByRGBA(255, 255, 0, 1));
  p.add(utils.Point.createByRGBA(0, 0, 255, 1));
  p.add(utils.Point.createByRGBA(0, 255, 0, 1));

  //   new image.ErrorDiffusionRiemersma();

  const outPointContainer = applyPaletteSync(container, p, {
    imageQuantization: 'atkinson',
    colorDistanceFormula: 'euclidean-bt709-noalpha',
  });

  const r = sharp(outPointContainer.toUint8Array(), {
    raw: {
      width,
      height,
      channels,
    },
  });
  r.removeAlpha().png().toFile('./out.png');
};

process();
