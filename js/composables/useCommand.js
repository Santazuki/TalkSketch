import { CommandParser } from '../utils/parser.js';

export function useCommand() {
    const parser = new CommandParser();

    function parseCommand(text) {
        return parser.parse(text);
    }

    return {
        parseCommand
    };
}
