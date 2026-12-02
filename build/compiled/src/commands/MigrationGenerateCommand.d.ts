import * as yargs from "yargs";
/**
 * Generates a new migration file with sql needs to be executed to update schema.
 */
export declare class MigrationGenerateCommand implements yargs.CommandModule {
    command: string;
    describe: string;
    aliases: string;
    builder(args: yargs.Argv): yargs.Argv<{
        c: string;
    } & {
        n: string;
    } & {
        d: unknown;
    } & {
        p: boolean;
    } & {
        f: string;
    } & {
        o: boolean;
    } & {
        dr: boolean;
    } & {
        ch: boolean;
    }>;
    handler(args: yargs.Arguments): Promise<void>;
    /**
     * Formats query parameters for migration queries if parameters actually exist
     */
    protected static queryParams(parameters: any[] | undefined): string;
    /**
     * Gets contents of the migration file.
     */
    protected static getTemplate(name: string, timestamp: number, upSqls: string[], downSqls: string[]): string;
    /**
     * Gets contents of the migration file in Javascript.
     */
    protected static getJavascriptTemplate(name: string, timestamp: number, upSqls: string[], downSqls: string[]): string;
    /**
     * Escapes introspected SQL for embedding in a template literal: backslashes, backticks
     * and `${` would otherwise run as code in the generated migration (GHSA-2rp8-mm9q-fp49).
     */
    protected static escapeTemplateLiteral(query: string): string;
    /**
     * Same for the double-quoted strings used with MySQL: an unescaped backslash lets `\"` close the string.
     */
    protected static escapeDoubleQuotedString(query: string): string;
    /**
     *
     */
    protected static prettifyQuery(query: string): string;
}
