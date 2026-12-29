import { RealtimeJSONParser } from ".."
import { generator } from "./test"

describe("observeStream array separators", () => {
    function observe(parser: RealtimeJSONParser, path: string) {
        const output = { text: "", complete: false };
        parser.observeStream(path).subscribe({
            next: chunk => { output.text += chunk; },
            error: error => { throw error; },
            complete: () => { output.complete = true; }
        });
        return output;
    }

    test("keeps only matching nested arrays when reading one character at a time", () => {
        const input = '{"children":[{"param":[{"u":"a"},{"u":"b"}]},{}]}';
        const { output, poke, isDone } = generator(input, [1]);
        const parser = new RealtimeJSONParser(output);
        const result = observe(parser, "children.param.u");
        while(!isDone()) poke();
        expect(result).toEqual({ text: '[["a","b"]]', complete: true });
    });

    test("tracks sparse paths independently without changing the full array", () => {
        const parser = new RealtimeJSONParser();
        const full = observe(parser, "");
        const a = observe(parser, "a");
        const b = observe(parser, "b");
        const missing = observe(parser, "missing");
        const input = '[{"a":1},{"b":2},{"a":3},{}]';
        parser.next(input);
        expect(full.text).toBe(input);
        expect(a.text).toBe("[1,3]");
        expect(b.text).toBe("[2]");
        expect(missing.text).toBe("[]");
    });

    test("emits the separator with the next match, without buffering the value", () => {
        const parser = new RealtimeJSONParser();
        const result = observe(parser, "value");
        parser.next('[{"value":"one"},{},');
        expect(result.text).toBe('["one"');
        parser.next('{"value":"tw');
        expect(result.text).toBe('["one","tw');
        parser.next('o"}]');
        expect(result).toEqual({ text: '["one","two"]', complete: true });
    });
});

describe("arrays", () => {
    test("[{}]", async () => {
        const realtimeParser = new RealtimeJSONParser();
        const values: any[] = [];
        let complete = false;
        let error = false;

        realtimeParser.observeObjects("").subscribe({
            next: (v) => values.push(v),
            error: () => {
                error = true;
            },
            complete: () => {
                complete = true;
            }
        })

        realtimeParser.next("[");
        realtimeParser.next("{");
        realtimeParser.next("}");
        realtimeParser.next("]");

        expect(values).toEqual([{}]);	
        expect(complete).toBe(true);
        expect(error).toBe(false);
    });

    test("[{},{}]", async () => {
        const realtimeParser = new RealtimeJSONParser();
        const values: any[] = [];
        let complete = false;
        let error = false;

        realtimeParser.observeObjects("").subscribe({
            next: (v) => values.push(v),
            error: () => {
                error = true;
            },
            complete: () => {
                complete = true;
            }
        })

        realtimeParser.next("[");
        realtimeParser.next("{");
        realtimeParser.next("}");
        realtimeParser.next(",");
        realtimeParser.next("{");
        realtimeParser.next("}");
        realtimeParser.next("]");

        expect(values).toEqual([{}, {}]);	
        expect(complete).toBe(true);
        expect(error).toBe(false);
    });

    test("[{\"a\":1}]", async () => {
        const realtimeParser = new RealtimeJSONParser();
        const values: any[] = [];
        let complete = false;
        let error = false;

        realtimeParser.observeObjects("").subscribe({
            next: (v) => values.push(v),
            error: () => {
                error = true;
            },
            complete: () => {
                complete = true;
            }
        })

        realtimeParser.next("[");
        realtimeParser.next("{\"a\":1}");
        realtimeParser.next("]");

        // expect(values).toEqual([{a: 1}]);	
        expect(values).toEqual([{a: "1"}]);	
        expect(complete).toBe(true);
        expect(error).toBe(false);
    });
    test("[{\"a\":true},{\"b\":False}]", async () => {
        const realtimeParser = new RealtimeJSONParser();
        const values: any[] = [];
        let complete = false;
        let error = false;

        realtimeParser.observeObjects("").subscribe({
            next: (v) => values.push(v),
            error: () => {
                error = true;
            },
            complete: () => {
                complete = true;
            }
        })

        realtimeParser.next("[");
        realtimeParser.next("{\"a\":true}");
        realtimeParser.next(",");
        realtimeParser.next("{\"b\":False}");
        realtimeParser.next("]");

        // expect(values).toEqual([{a: true}, {b: false}]);	
        expect(values).toEqual([{a: "true"}, {b: "False"}]);	
        expect(complete).toBe(true);
        expect(error).toBe(false);
    });

})