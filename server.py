#!/usr/bin/env python3
"""
Simple HTTP Server for Enterprise Agent Chat Application
Usage: python server.py [port]
Default port: 8000
"""

import http.server
import socketserver
import sys
import os
import webbrowser
from pathlib import Path

# Default port
PORT = 8000

# Get port from command line argument if provided
if len(sys.argv) > 1:
    try:
        PORT = int(sys.argv[1])
    except ValueError:
        print("Invalid port number. Using default port 8000.")

# Change to the directory containing this script
os.chdir(Path(__file__).parent)

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    """Custom handler to serve the application with proper MIME types"""
    
    def end_headers(self):
        # Add security headers
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'DENY')
        self.send_header('X-XSS-Protection', '1; mode=block')
        super().end_headers()
    
    def guess_type(self, path):
        """Override to ensure proper MIME types"""
        mimetype, encoding = super().guess_type(path)
        
        # Ensure JavaScript files have correct MIME type
        if path.endswith('.js'):
            return 'application/javascript', encoding
        elif path.endswith('.css'):
            return 'text/css', encoding
        elif path.endswith('.html'):
            return 'text/html', encoding
        
        return mimetype, encoding

def main():
    """Start the HTTP server"""
    
    # Check if index.html exists
    if not os.path.exists('index.html'):
        print("Error: index.html not found in current directory!")
        print("Make sure you're running this script from the application directory.")
        sys.exit(1)
    
    try:
        with socketserver.TCPServer(("", PORT), CustomHTTPRequestHandler) as httpd:
            print(f"Enterprise Agent Chat Application")
            print(f"Server starting at http://localhost:{PORT}")
            print(f"Serving directory: {os.getcwd()}")
            print(f"\nDemo Credentials:")
            print(f"  Admin:    admin / admin123")
            print(f"  Agent:    agent1 / agent123") 
            print(f"  User:     user1 / user123")
            print(f"\nPress Ctrl+C to stop the server")
            
            # Try to open browser automatically
            try:
                webbrowser.open(f'http://localhost:{PORT}')
                print(f"Opening browser...")
            except:
                print(f"Could not open browser automatically.")
                print(f"Please open http://localhost:{PORT} in your browser.")
            
            httpd.serve_forever()
            
    except OSError as e:
        if e.errno == 48 or e.errno == 98:  # Address already in use
            print(f"Error: Port {PORT} is already in use.")
            print(f"Try a different port: python server.py {PORT + 1}")
        else:
            print(f"Error starting server: {e}")
        sys.exit(1)
    except KeyboardInterrupt:
        print(f"\nServer stopped.")

if __name__ == "__main__":
    main()