const networkFundamentals = {
  id: 'network-fundamentals',
  title: 'Network Fundamentals',
  color: 'blue',
  category: 'Backend',
  description: 'OSI model, TCP/IP, common protocols, ports, and web networking concepts',
  sections: [
    {
      title: 'OSI Model Layers',
      items: [
        { label: 'Layer 7 - Application', language: 'text', code: `HTTP, FTP, SMTP, DNS, SSH, Telnet`, note: 'Closest to the user; provides services for apps' },
        { label: 'Layer 6 - Presentation', language: 'text', code: `SSL/TLS, JPEG, GIF, MP3, ASCII`, note: 'Handles data translation and encryption' },
        { label: 'Layer 5 - Session', language: 'text', code: `NetBIOS, RPC, Sockets`, note: 'Manages sessions between applications' },
        { label: 'Layer 4 - Transport', language: 'text', code: `TCP, UDP`, note: 'Handles end-to-end communication and data flow control' },
        { label: 'Layer 3 - Network', language: 'text', code: `IP (IPv4, IPv6), ICMP, Router`, note: 'Manages logical addressing and routing' },
        { label: 'Layer 2 - Data Link', language: 'text', code: `Ethernet, MAC Address, Switch`, note: 'Provides physical addressing and error detection' },
        { label: 'Layer 1 - Physical', language: 'text', code: `Cables, Hubs, Repeater, Bits`, note: 'Transmission of raw bits over physical medium' }
      ]
    },
    {
      title: 'TCP vs UDP',
      items: [
        { label: 'TCP - Transmission Control Protocol', language: 'text', code: `1. Connection-oriented (3-way handshake)\n2. Reliability (retransmits lost packets)\n3. Ordered (segments arrive in order)\n4. Error-checked`, note: 'Used for HTTP, SSH, FTP, SMTP' },
        { label: 'UDP - User Datagram Protocol', language: 'text', code: `1. Connectionless (send and forget)\n2. Fast (low overhead)\n3. Unreliable (no retransmissions)\n4. Unordered`, note: 'Used for Streaming, Gaming, VoIp, DNS' },
        { label: '3-Way Handshake', language: 'text', code: `SYN -> SYN-ACK -> ACK`, note: 'The sequence for establishing a TCP connection' },
        { label: 'TCP vs UDP Comparison', language: 'text', code: `TCP: Reliable but slow\nUDP: Fast but lossy` }
      ]
    },
    {
      title: 'Common Ports',
      items: [
        { label: 'Web Protocols', language: 'text', code: `HTTP: 80\nHTTPS: 443\nHTTP3: 443 (UDP)` },
        { label: 'Remote Access', language: 'text', code: `SSH: 22\nTelnet: 23\nRDP: 3389` },
        { label: 'File & Email', language: 'text', code: `FTP: 21 (control)\nSMTP: 25\nIMAP: 143\nPOP3: 110` },
        { label: 'Database Ports', language: 'text', code: `MySQL: 3306\nPostgreSQL: 5432\nRedis: 6379\nMongoDB: 27017` },
        { label: 'Infrastructure', language: 'text', code: `DNS: 53 (UDP)\nDHCP: 67, 68` }
      ]
    },
    {
      title: 'HTTP Methods',
      items: [
        { label: 'GET', language: 'text', code: `Retrieves data from a resource (idempotent/safe)` },
        { label: 'POST', language: 'text', code: `Creates a new resource (non-idempotent)` },
        { label: 'PUT', language: 'text', code: `Updates an entire resource (idempotent)` },
        { label: 'PATCH', language: 'text', code: `Partially updates a resource (non-idempotent)` },
        { label: 'DELETE', language: 'text', code: `Removes a resource (idempotent)` },
        { label: 'OPTIONS', language: 'text', code: `Returns allowed methods (PREFLIGHT/safe)` }
      ]
    },
    {
      title: 'HTTP Status Codes',
      items: [
        { label: '1xx Informational', language: 'text', code: `100 Continue\n101 Switching Protocols` },
        { label: '2xx Success', language: 'text', code: `200 OK\n201 Created (POST)\n204 No Content` },
        { label: '3xx Redirection', language: 'text', code: `301 Moved Permanently\n302 Found (moved temporarily)\n304 Not Modified (caching)` },
        { label: '4xx Client Error', language: 'text', code: `400 Bad Request\n401 Unauthorized\n403 Forbidden\n404 Not Found\n429 Too Many Requests (rate limiting)` },
        { label: '5xx Server Error', language: 'text', code: `500 Internal Server Error\n502 Bad Gateway\n503 Service Unavailable\n504 Gateway Timeout` }
      ]
    },
    {
      title: 'DNS Resource Records',
      items: [
        { label: 'A Record', language: 'text', code: `Maps hostname to IPv4 address` },
        { label: 'AAAA Record', language: 'text', code: `Maps hostname to IPv6 address` },
        { label: 'CNAME Record', language: 'text', code: `Alias (one hostname to another domain)` },
        { label: 'MX Record', language: 'text', code: `Mail Exchange (handles email servers for a domain)` },
        { label: 'TXT Record', language: 'text', code: `Stores text info (often used for verification: SPF, DKIM)` },
        { label: 'NS Record', language: 'text', code: `Indicates the authoritative Name Servers for a domain` }
      ]
    },
    {
      title: 'IP Addressing',
      items: [
        { label: 'IPv4 Address', language: 'text', code: `32-bit (4 decimal segments: 192.168.1.1)`, note: 'approx. 4.3 billion addresses' },
        { label: 'IPv6 Address', language: 'text', code: `128-bit (8 hex segments: 2001:0db8:...)`, note: 'v6 solves the address exhaustion problem' },
        { label: 'Subnet Mask', language: 'text', code: `255.255.255.0 (/24 notation)`, note: 'Separates the network portion from the host portion' },
        { label: 'Public vs Private', language: 'text', code: `Private IPs (RFC 1918): 10.x, 172.16.x, 192.168.x`, note: 'Private addresses are not routable on the public internet' }
      ]
    },
    {
      title: 'Load Balancing',
      items: [
        { label: 'Layer 4 Load Balancing', language: 'text', code: `Based on Transport Layer (IP/Port only)`, note: 'Very fast as it doesnt inspect the data' },
        { label: 'Layer 7 Load Balancing', language: 'text', code: `Based on Application Layer (HTTP Headers, Cookies, URL)`, note: 'Allows for sophisticated routing rules' },
        { label: 'Algorithms', language: 'text', code: `Round Robin, Least Connections, IP Hash` }
      ]
    },
    {
      title: 'SSL/TLS Concepts',
      items: [
        { label: 'SSL/TLS Handshake', language: 'text', code: `1. Client Hello\n2. Server Hello + Certificate\n3. Authentication\n4. Key Exchange\n5. Symmetric Encryption begins` },
        { label: 'Public/Private Keys', language: 'text', code: `Asymmetric encryption establishes secure symmetric keys` },
        { label: 'Certificate Authority (CA)', language: 'text', code: `Trusted third-party (like Let's Encrypt) that signs certificates` }
      ]
    },
    {
      title: 'What Happens When You Open a URL',
      items: [
        { label: 'Step by step', language: 'text', code: `1. Browser checks its cache, then asks DNS: name -> IP address\n2. TCP handshake (1 round trip), or QUIC for HTTP/3\n3. TLS handshake: certificate checked, keys agreed (1 round trip in TLS 1.3)\n4. GET request sent; a CDN may answer without reaching your server\n5. HTML arrives and is parsed; CSS, JavaScript and images are requested\n6. Layout, paint, scripts run` },
        { label: 'DNS lookup path', language: 'text', code: `Browser cache -> operating system -> resolver (ISP, 1.1.1.1, 8.8.8.8)\n-> root server -> .com server -> the domain's own name server\nAnswers are cached for their TTL. Lower the TTL a day before moving servers.` },
      ]
    },
    {
      title: 'HTTP Versions & Real Time',
      items: [
        { label: 'HTTP/1.1, 2 and 3', language: 'text', code: `HTTP/1.1   text; one request at a time per connection; browsers open about 6\nHTTP/2     binary; many requests share one TCP connection; header compression\nHTTP/3     over QUIC (UDP); one lost packet no longer stalls every stream` },
        { label: 'Live updates', language: 'text', code: `Polling              ask every few seconds            simplest\nServer-sent events   one-way, server to browser       reconnects by itself\nWebSocket            two-way, stays open              chat, games\nWebRTC               browser to browser               video calls` },
      ]
    },
    {
      title: 'Subnets & Routing',
      items: [
        { label: 'CIDR quick table', language: 'text', code: `CIDR   mask               addresses   usable\n/8     255.0.0.0          16,777,216  16,777,214\n/16    255.255.0.0        65,536      65,534\n/24    255.255.255.0      256         254\n/26    255.255.255.192    64          62\n/30    255.255.255.252    4           2\n/32    255.255.255.255    1           a single host` },
        { label: 'Private and special ranges', language: 'text', code: `10.0.0.0/8        172.16.0.0/12      192.168.0.0/16     private\n127.0.0.0/8       this machine\n169.254.0.0/16    link-local; 169.254.169.254 is cloud metadata\n0.0.0.0           "every interface" when a server listens on it` },
        { label: 'NAT, VPN, proxy, firewall', language: 'text', code: `NAT             many private addresses share one public address\nVPN             encrypted tunnel into another network\nForward proxy   stands in for the client\nReverse proxy   stands in for the server (Nginx, CDN)\nFirewall        allows or blocks by address, port and direction` },
      ]
    },
    {
      title: 'Troubleshooting Commands',
      items: [
        { label: 'Is it DNS, the network or the app?', language: 'bash', code: `dig +short example.com            # DNS answer\ndig @1.1.1.1 example.com          # ask a different resolver\nping -c 4 example.com             # reachable? (some hosts ignore ping)\ntraceroute example.com            # where does it stop?\nnc -vz example.com 443            # is the port open?\ncurl -v https://example.com       # TLS and headers\nopenssl s_client -connect example.com:443 -servername example.com` },
        { label: 'Local ports', language: 'bash', code: `lsof -i :3000                     # what is using port 3000 (macOS, Linux)\nss -tlnp                          # listening ports (Linux)\nnetstat -ano | findstr :3000      # Windows\nsudo tcpdump -i any port 53       # watch the packets` },
        { label: 'Reading errors', language: 'text', code: `Name not resolved      DNS: wrong name or record\nConnection refused     host is up, nothing listening on that port\nConnection timed out   firewall, wrong address, or host down\nConnection reset       the other side closed it abruptly\n502 / 504              the proxy is fine, the app behind it is not` },
      ]
    },
  ]
}

export default networkFundamentals
