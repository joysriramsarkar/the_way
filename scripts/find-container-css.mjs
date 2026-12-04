import http from 'http';

http.get('http://localhost:3000/_next/static/chunks/3ymyzq67gbk4l.css', (res) => {
  let css = '';
  res.on('data', c => css += c);
  res.on('end', () => {
    // Search for every single occurrence of ".container"
    let index = 0;
    while ((index = css.indexOf('.container', index)) !== -1) {
      const start = Math.max(0, index - 50);
      const end = Math.min(css.length, index + 150);
      console.log('--- FOUND AT ' + index + ' ---');
      console.log(css.slice(start, end));
      index += 10;
    }
  });
});
