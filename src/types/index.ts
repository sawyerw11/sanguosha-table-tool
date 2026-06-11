export type Role =
  | '\u9f99\u5e05'
  | '\u9f99\u62a4\u536b'
  | '\u9f99\u5185\u5978'
  | '\u864e\u5e05'
  | '\u864e\u62a4\u536b'
  | '\u864e\u5185\u5978';

export interface PlayerState {
  gameSeed: string;
  seat: number;
  role: Role;
  revealed: boolean;
  gameStarted: boolean;
}
