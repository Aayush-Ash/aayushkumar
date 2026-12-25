/** Colour world for each case page, taken from that project's own screens. */
export interface SceneColors {
  bg: string;
  ink: string;
  accent: string;
  /** Text colour that stays readable on top of `accent`. */
  onAccent: string;
  /** The title as it is set across two lines on the case page. */
  lines: [string, string];
  /** Shape of the screenshot, when it is wider than the usual 16 by 10. */
  ratio?: number;
}

export const SCENES: Record<string, SceneColors> = {
  'katyuri-jewels': { bg: '#1b110a', ink: '#f6dfbd', accent: '#e0a45a', onAccent: '#1b110a', lines: ['Katyuri', 'Fine Jewels'] },
  mugwort: { bg: '#efe5cf', ink: '#1f2d1b', accent: '#56692f', onAccent: '#fbf6ea', lines: ['MORA', 'MORI®'], ratio: 2.01 },
  'my-deitician': { bg: '#0c3625', ink: '#e6f6e6', accent: '#63d692', onAccent: '#06180f', lines: ['Nutrition', 'by Lovneet'] },
  'happy-ai': { bg: '#04161d', ink: '#d6faff', accent: '#35d5e2', onAccent: '#04161d', lines: ['HAPPY AI', 'Voice Core'] },
  'incubr-build': { bg: '#d8d2c4', ink: '#181410', accent: '#f2481a', onAccent: '#181410', lines: ['Incubr', 'Build Studio'] },
  'incubr-crm': { bg: '#19060f', ink: '#fde8f2', accent: '#ff3d9a', onAccent: '#19060f', lines: ['Lead Desk', 'Incubr CRM'] },
  akfit: { bg: '#c6ee1e', ink: '#0d1407', accent: '#0d1407', onAccent: '#c6ee1e', lines: ['AK', 'Fitness'] },
  sakurakeys: { bg: '#f5c0cc', ink: '#3b0b1b', accent: '#c4204b', onAccent: '#fff1f3', lines: ['Sakura', 'Keys'] },
  xtremis: { bg: '#0a1c27', ink: '#d9f0f8', accent: '#ffb648', onAccent: '#0a1c27', lines: ['Xtremis', 'Helmet HUD'] },
  mojito: { bg: '#1d5733', ink: '#f6f8dc', accent: '#f4d44d', onAccent: '#16331f', lines: ['Mojito', 'Experience'] },
};
