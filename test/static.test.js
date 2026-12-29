"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
const __1 = require("..");
const test_1 = require("./test");
describe("observeStream array separators", () => {
    function observe(parser, path) {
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
        const { output, poke, isDone } = (0, test_1.generator)(input, [1]);
        const parser = new __1.RealtimeJSONParser(output);
        const result = observe(parser, "children.param.u");
        while (!isDone())
            poke();
        expect(result).toEqual({ text: '[["a","b"]]', complete: true });
    });
    test("tracks sparse paths independently without changing the full array", () => {
        const parser = new __1.RealtimeJSONParser();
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
        const parser = new __1.RealtimeJSONParser();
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
    test("[{}]", () => __awaiter(void 0, void 0, void 0, function* () {
        const realtimeParser = new __1.RealtimeJSONParser();
        const values = [];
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
        });
        realtimeParser.next("[");
        realtimeParser.next("{");
        realtimeParser.next("}");
        realtimeParser.next("]");
        expect(values).toEqual([{}]);
        expect(complete).toBe(true);
        expect(error).toBe(false);
    }));
    test("[{},{}]", () => __awaiter(void 0, void 0, void 0, function* () {
        const realtimeParser = new __1.RealtimeJSONParser();
        const values = [];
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
        });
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
    }));
    test("[{\"a\":1}]", () => __awaiter(void 0, void 0, void 0, function* () {
        const realtimeParser = new __1.RealtimeJSONParser();
        const values = [];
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
        });
        realtimeParser.next("[");
        realtimeParser.next("{\"a\":1}");
        realtimeParser.next("]");
        // expect(values).toEqual([{a: 1}]);	
        expect(values).toEqual([{ a: "1" }]);
        expect(complete).toBe(true);
        expect(error).toBe(false);
    }));
    test("[{\"a\":true},{\"b\":False}]", () => __awaiter(void 0, void 0, void 0, function* () {
        const realtimeParser = new __1.RealtimeJSONParser();
        const values = [];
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
        });
        realtimeParser.next("[");
        realtimeParser.next("{\"a\":true}");
        realtimeParser.next(",");
        realtimeParser.next("{\"b\":False}");
        realtimeParser.next("]");
        // expect(values).toEqual([{a: true}, {b: false}]);	
        expect(values).toEqual([{ a: "true" }, { b: "False" }]);
        expect(complete).toBe(true);
        expect(error).toBe(false);
    }));
});
//# sourceMappingURL=static.test.js.map