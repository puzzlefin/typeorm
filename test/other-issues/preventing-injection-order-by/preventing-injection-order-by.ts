import "reflect-metadata";
import {expect} from "chai";
import {Connection} from "../../../src";
import {Post} from "./entity/Post";

// GHSA-9ggv-8w38-r7pm: ORDER BY direction/nulls are concatenated into SQL, so they must be allowlisted.
// Runs without a database: only entity metadata is built, no query is executed.
describe("other issues > preventing-injection > order by", () => {

    const connection = new Connection({ type: "postgres", name: "preventing-injection-order-by", entities: [Post] });
    before(() => (connection as any).buildMetadatas());

    const update = () => connection.createQueryBuilder().update(Post).set({ title: "test" });
    const softDelete = () => connection.createQueryBuilder().softDelete().from(Post);
    const select = () => connection.createQueryBuilder(Post, "post");

    const builders: [string, () => any][] = [
        ["UpdateQueryBuilder", update],
        ["SoftDeleteQueryBuilder", softDelete],
    ];

    for (const [name, qb] of builders) {
        it(`should reject non-allowed order by values on ${name}`, () => {
            expect(() => qb().orderBy("id", "ASC, (SELECT pg_sleep(2))" as any)).to.throw(/Invalid order direction/);
            expect(() => qb().orderBy("id").addOrderBy("title", "DESC; DROP TABLE post" as any)).to.throw(/Invalid order direction/);
            expect(() => qb().orderBy("id", "ASC", "NULLS FIRST; DROP TABLE post" as any)).to.throw(/Invalid nulls option/);
            expect(() => qb().addOrderBy("id", "ASC", "NULLS FIRST; DROP TABLE post" as any)).to.throw(/Invalid nulls option/);
            expect(() => qb().orderBy({ id: "ASC; DROP TABLE post" } as any)).to.throw(/Invalid order direction/);
            expect(() => qb().orderBy({ id: { order: "ASC; DROP TABLE post", nulls: "NULLS FIRST" } } as any)).to.throw(/Invalid order direction/);
            expect(() => qb().orderBy({ id: { order: "ASC", nulls: "NULLS FIRST; DROP TABLE post" } } as any)).to.throw(/Invalid nulls option/);
            expect(() => qb().orderBy({ id: 1 } as any)).to.throw(/Invalid order-by value/);
        });

        it(`should reject non-allowed order by values set directly on the expression map of ${name}`, () => {
            const builder = qb();
            builder.expressionMap.orderBys = { id: "ASC; DROP TABLE post" };
            expect(() => builder.getQuery()).to.throw(/Invalid order direction/);
        });

        it(`should keep accepting valid order by values on ${name}`, () => {
            expect(() => qb().orderBy("id", "ASC")).to.not.throw();
            expect(() => qb().orderBy("id", "DESC", "NULLS LAST").addOrderBy("title", "ASC", "NULLS FIRST")).to.not.throw();
            expect(() => qb().orderBy({ id: "DESC", title: { order: "ASC", nulls: "NULLS LAST" } })).to.not.throw();

            const sql = qb().orderBy("id", "DESC").addOrderBy("title", "ASC", "NULLS LAST").getQuery();
            expect(sql).to.contain(`ORDER BY "id" DESC, "title" ASC NULLS LAST`);
        });
    }

    it("should reject non-allowed values in the object form of SelectQueryBuilder.orderBy", () => {
        expect(() => select().orderBy({ "post.id": "ASC; DROP TABLE post" } as any)).to.throw(/Invalid order direction/);
        expect(() => select().orderBy({ "post.id": { order: "ASC", nulls: "NULLS LAST; DROP TABLE post" } } as any)).to.throw(/Invalid nulls option/);
        expect(() => select().orderBy({ "post.id": "DESC" })).to.not.throw();
    });

});
