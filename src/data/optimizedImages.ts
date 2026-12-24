import aboutJpg from '../assets/images/about_lateral_quartz_cranium_1796813697701.jpg';
import aboutWebp from '../assets/images/about_lateral_quartz_cranium_1796813697701.webp';
import aboutWebp800 from '../assets/images/about_lateral_quartz_cranium_1796813697701-800.webp';
import skull01Jpg from '../assets/images/nb3_matte_01_detection.jpg';
import skull01Webp from '../assets/images/nb3_matte_01_detection.webp';
import skull01Webp800 from '../assets/images/nb3_matte_01_detection-800.webp';
import skull02Jpg from '../assets/images/nb3_matte_02_measuring.jpg';
import skull02Webp from '../assets/images/nb3_matte_02_measuring.webp';
import skull02Webp800 from '../assets/images/nb3_matte_02_measuring-800.webp';
import skull03Jpg from '../assets/images/nb3_matte_03_personality.jpg';
import skull03Webp from '../assets/images/nb3_matte_03_personality.webp';
import skull03Webp800 from '../assets/images/nb3_matte_03_personality-800.webp';
import skull04Jpg from '../assets/images/nb3_matte_04_frontal.jpg';
import skull04Webp from '../assets/images/nb3_matte_04_frontal.webp';
import skull04Webp800 from '../assets/images/nb3_matte_04_frontal-800.webp';
import skull05Jpg from '../assets/images/nb3_matte_05_harmony.jpg';
import skull05Webp from '../assets/images/nb3_matte_05_harmony.webp';
import skull05Webp800 from '../assets/images/nb3_matte_05_harmony-800.webp';
import skull06Jpg from '../assets/images/nb3_matte_06_temporal.jpg';
import skull06Webp from '../assets/images/nb3_matte_06_temporal.webp';
import skull06Webp800 from '../assets/images/nb3_matte_06_temporal-800.webp';
import tiltJpg from '../assets/images/nb3_matte_tilt_gimbal.jpg';
import tiltWebp from '../assets/images/nb3_matte_tilt_gimbal.webp';
import tiltWebp800 from '../assets/images/nb3_matte_tilt_gimbal-800.webp';
import albrightJpg from '../assets/images/scanner_subject_albright_1796813175220.jpg';
import albrightWebp from '../assets/images/scanner_subject_albright_1796813175220.webp';
import albrightWebp640 from '../assets/images/scanner_subject_albright_1796813175220-640.webp';
import forbesJpg from '../assets/images/scanner_subject_forbes_1796813174636.jpg';
import forbesWebp from '../assets/images/scanner_subject_forbes_1796813174636.webp';
import forbesWebp640 from '../assets/images/scanner_subject_forbes_1796813174636-640.webp';
import mercerJpg from '../assets/images/scanner_subject_mercer_1796813175591.jpg';
import mercerWebp from '../assets/images/scanner_subject_mercer_1796813175591.webp';
import mercerWebp640 from '../assets/images/scanner_subject_mercer_1796813175591-640.webp';

export interface OptimizedImageAsset {
  jpg: string;
  webp: string;
  webpSrcSet: string;
  width: number;
  height: number;
}

function asset(
  jpg: string,
  webp: string,
  webpSmall: string,
  smallWidth: number,
  width: number,
  height: number
): OptimizedImageAsset {
  return {
    jpg,
    webp,
    webpSrcSet: `${webpSmall} ${smallWidth}w, ${webp} ${width}w`,
    width,
    height,
  };
}

export const SKULL_01_DETECTION = asset(skull01Jpg, skull01Webp, skull01Webp800, 800, 1344, 756);
export const SKULL_02_MEASURING = asset(skull02Jpg, skull02Webp, skull02Webp800, 800, 1344, 756);
export const SKULL_03_PERSONALITY = asset(skull03Jpg, skull03Webp, skull03Webp800, 800, 1344, 756);
export const SKULL_04_FRONTAL = asset(skull04Jpg, skull04Webp, skull04Webp800, 800, 1344, 756);
export const SKULL_05_HARMONY = asset(skull05Jpg, skull05Webp, skull05Webp800, 800, 1344, 756);
export const SKULL_06_TEMPORAL = asset(skull06Jpg, skull06Webp, skull06Webp800, 800, 1344, 756);
export const TILT_GIMBAL = asset(tiltJpg, tiltWebp, tiltWebp800, 800, 1152, 864);
export const ABOUT_LATERAL_CRANIUM = asset(aboutJpg, aboutWebp, aboutWebp800, 800, 1200, 896);
export const PORTRAIT_FORBES = asset(forbesJpg, forbesWebp, forbesWebp640, 640, 1024, 1024);
export const PORTRAIT_ALBRIGHT = asset(albrightJpg, albrightWebp, albrightWebp640, 640, 1024, 1024);
export const PORTRAIT_MERCER = asset(mercerJpg, mercerWebp, mercerWebp640, 640, 1024, 1024);
