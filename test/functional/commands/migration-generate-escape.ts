import {expect} from "chai";
import {MigrationGenerateCommand} from "../../../src/commands/MigrationGenerateCommand";

// GHSA-2rp8-mm9q-fp49: introspected SQL (column comments, defaults) is embedded in generated migration source.
describe("commands - migration generate - string escaping", () => {

    const command = MigrationGenerateCommand as any;

    const payloads = [
        "contains `backticks` in comment",
        "path\\to\\file",
        "${process.exit(1)}",
        "\\${process.exit(1)}",
        "\\`); process.exit(1); (`",
        "say \"hi\"",
        "\\\"); process.exit(1); (\"",
        "ends with backslash \\",
    ];

    // Evaluating the generated literal must give back the original SQL without running any code.
    for (const sql of payloads) {
        it(`should round-trip ${JSON.stringify(sql)} through a template literal`, () => {
            const literal = "`" + command.escapeTemplateLiteral(`COMMENT ON COLUMN "post"."title" IS '${sql}'`) + "`";
            expect(new Function(`return ${literal};`)()).to.equal(`COMMENT ON COLUMN "post"."title" IS '${sql}'`);
        });

        it(`should round-trip ${JSON.stringify(sql)} through a double-quoted string`, () => {
            const literal = "\"" + command.escapeDoubleQuotedString("ALTER TABLE `post` COMMENT '" + sql + "'") + "\"";
            expect(new Function(`return ${literal};`)()).to.equal("ALTER TABLE `post` COMMENT '" + sql + "'");
        });
    }

    it("should not leave an unescaped interpolation in the template literal", () => {
        const escaped: string = command.escapeTemplateLiteral("${process.exit(1)} and \\${x}");
        expect(escaped).to.not.match(/(^|[^\\])(\\\\)*\$\{/);
    });

});
