import http from 'http';

http.get('http://localhost:3000', (res) => {
  let body = '';
  res.on('data', c => body += c);
  res.on('end', () => {
    console.log('HTML size:', body.length);
    const cssMatches = body.match(/href="([^"]+\.css[^"]*)"/g);
    console.log('CSS matches:', cssMatches);
  });
});
