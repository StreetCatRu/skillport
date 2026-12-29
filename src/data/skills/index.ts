import type { CatalogItem } from '../../lib/types';
import { addyosmaniSkills } from './addyosmani';
import { anthropicSkills } from './anthropic';
import { cloudflareSkills } from './cloudflare';
import { communitySkills } from './community';
import { deepmindSkills } from './deepmind';
import { emilSkills } from './emil';
import { expoSkills } from './expo';
import { firebaseSkills } from './firebase';
import { marketingSkills } from './marketingskills';
import { mattPocockSkills } from './mattpocock';
import { neonSkills } from './neon';
import { obsidianSkills } from './obsidian';
import { openaiSkills } from './openai';
import { planetscaleSkills } from './planetscale';
import { prismaSkills } from './prisma';
import { remotionSkills } from './remotion';
import { supabaseSkills } from './supabase';
import { superpowersSkills } from './superpowers';
import { vercelSkills } from './vercel';
import { wordpressSkills } from './wordpress';

/** Все навыки каталога: проверенные открытые репозитории со SKILL.md. */
export const skillItems: CatalogItem[] = [
  ...anthropicSkills,
  ...vercelSkills,
  ...superpowersSkills,
  ...mattPocockSkills,
  ...openaiSkills,
  ...remotionSkills,
  ...cloudflareSkills,
  ...emilSkills,
  ...addyosmaniSkills,
  ...marketingSkills,
  ...deepmindSkills,
  ...communitySkills,
  ...supabaseSkills,
  ...neonSkills,
  ...firebaseSkills,
  ...wordpressSkills,
  ...expoSkills,
  ...prismaSkills,
  ...obsidianSkills,
  ...planetscaleSkills,
];
