
export enum ScreenType {
  HOME = 'HOME',
  LOGIC_MENU = 'LOGIC_MENU',
  ATTENTION_MENU = 'ATTENTION_MENU',
  PAINTING = 'PAINTING',
  CODING = 'CODING',
}

export enum LogicGameType {
  MATRIX = 'MATRIX',
  PATTERN = 'PATTERN',
  BALANCE = 'BALANCE',
}

export enum AttentionGameType {
  SHADOW = 'SHADOW',
  DIFFERENCE = 'DIFFERENCE',
  HIDDEN = 'HIDDEN',
}

export type RobotCommand = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface LevelConfig {
  id: number;
  question: string;
  // Dynamic fields based on game type
  data: any; 
}
