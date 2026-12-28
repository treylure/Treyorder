declare module 'sql.js/dist/sql-wasm-inline.js' {
  type V = string | number | null
  export default function init(): Promise<{ Database: new () => {
    exec(sql: string): { values: V[][] }[]; run(sql: string, p: V[]): void; getRowsModified(): number
    prepare(sql: string): { bind(p: V[]): void; step(): boolean; getAsObject(): object; free(): void }
  } }>
}
