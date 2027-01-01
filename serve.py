#!/usr/bin/env python3
"""A small local web server for Coffee Atlas. It needs nothing but Python 3.

    python3 serve.py               open the game in your browser
    python3 serve.py 9000          use another port
    python3 serve.py --no-open     do not open the browser

The game is made of JavaScript modules, and browsers load those only from a web server, not from
a double-clicked file. This server answers on your own computer only.
"""

import argparse
import functools
import http.server
import pathlib
import sys
import threading
import webbrowser


ROOT = pathlib.Path(__file__).resolve().parent


class Handler(http.server.SimpleHTTPRequestHandler):
    # Keep connections open: the game asks for dozens of small files at once.
    protocol_version = 'HTTP/1.1'
    disable_nagle_algorithm = True
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript',
        '.json': 'application/json',
        '.webp': 'image/webp',
        '.woff2': 'font/woff2',
    }

    def end_headers(self):
        # Always check for a newer file, so that an edit shows after a reload.
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

    def log_message(self, format, *args):
        # Print problems only.
        if len(args) > 1 and str(args[1]).startswith(('4', '5')):
            super().log_message(format, *args)


class Server(http.server.ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 256

    def handle_error(self, request, client_address):
        # A browser that closes a page while it is still loading is no error.
        if not isinstance(sys.exc_info()[1], (ConnectionError, TimeoutError)):
            super().handle_error(request, client_address)


def bind(port):
    """Take the wanted port, or the next free one."""
    handler = functools.partial(Handler, directory=str(ROOT))
    for candidate in range(port, port + 20):
        try:
            return Server(('127.0.0.1', candidate), handler)
        except OSError:
            continue
    sys.exit(f'No free port between {port} and {port + 19}.')


def main():
    parser = argparse.ArgumentParser(description='Play Coffee Atlas on this computer.')
    parser.add_argument('port', nargs='?', type=int, default=8197, help='port to listen on (default: 8197)')
    parser.add_argument('--no-open', action='store_true', help='do not open the browser')
    options = parser.parse_args()

    server = bind(options.port)
    url = f'http://localhost:{server.server_address[1]}/'
    print(f'Coffee Atlas is running at {url}\nPress Ctrl+C to stop.', flush=True)
    if not options.no_open:
        threading.Timer(0.5, webbrowser.open, [url]).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    main()
