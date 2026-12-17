/** Landscape of the course: fjord or Rhine. */
import { course } from '../../course/current.ts';
import type { Scene } from '../lib/scene.ts';
import { FjordScene } from './FjordScene.tsx';
import { RhineScene } from './RhineScene.tsx';

export function Landscape({ scene, className, narrow }: { scene: Scene; className?: string; narrow?: boolean }) {
  return course().id === 'de' ? <RhineScene {...scene} className={className} narrow={narrow} /> : <FjordScene time={scene.time} season={scene.season} className={className} narrow={narrow} />;
}
