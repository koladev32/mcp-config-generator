# MCP Configuration Generator

I've been spending a lot of time recently playing with MCP servers, and one thing kept slowing me down: writing configuration snippets for every client in the README or docs. So I put together a small open-source tool: [mcp-config-generator.koladev.xyz](https://mcp-config-generator.koladev.xyz/)  

👉 It generates ready-to-use configs for multiple MCP clients:

* **Remote servers:** Cursor, Claude Desktop, VS Code, Continue, AnythingLLM, Qodo Gen, Kiro, Opencode, Gemini CLI.
* **npm packages:** Same list as above.
* **Local scripts:** Cursor + Claude Desktop.

It's a simple idea, but I find it saving a lot of repetitive work. Open-source, and I'd love feedback from anyone building MCP servers.

## Getting Started

### Prerequisites

* Node.js 22+

* npm or yarn or pnpm

### Installation & Running

```bash
# Clone the repository
git clone https://github.com/koladev32/mcp-config-generator.git
cd mcp-config-generator

# Install dependencies
npm install

# Run the development server
npm run dev

# Build for production
npm run build

# Run tests
npm test
```

The app will be available at `http://localhost:3000`.

## Adding Support for New MCP Clients

To add support for a new MCP client, edit the `src/config/mcp-clients.ts` file and add a new client object to the `MCP_CLIENTS` array with the required `id`, `name`, `fileName`, `configGenerator` function, `documentationUrl`, and `description` properties. The `configGenerator` function should return the appropriate configuration object for your client based on the server type (remote, package, or local). Each client can have different configuration formats, so you'll need to implement the specific structure that your MCP client expects.

You can read more about that [in this file](./ADDING_NEW_CLIENTS.md).

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the [MIT License](LICENSE).

## Author

Made with ❤️ by [Koladev](https://koladev.xyz)
