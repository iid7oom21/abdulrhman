/*
MIT License

Copyright (c) 2026 Mini Terminal contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

// Standalone example. Each command returns a message for the local log.
export function terminal(root) {
  const form = document.createElement('form');
  const field = document.createElement('input');
  const send = document.createElement('button');
  const log = document.createElement('pre');
  field.dir = 'ltr';
  field.setAttribute('aria-label', 'الأمر');
  field.placeholder = 'TRACE';
  field.maxLength = 40;
  field.autocomplete = 'off';
  send.textContent = 'تنفيذ';
  log.setAttribute('role', 'log');
  form.append(field, send);
  root.replaceChildren(log, form);
  const commands = {
    HELP: () => 'HELP · TRACE · NIGHT · CLEAR',
    TRACE: () => '03:17  مرّ قارب عند الرصيف\n03:26  دوّى جرس الميناء\n03:40  عاد القارب بلا راكب',
    NIGHT: () => new Date().getHours() < 5 ? 'عاد المنار إلى العمل.' : 'يبقى المنار مطفأً حتى منتصف الليل.',
    CLEAR: () => { log.replaceChildren(); return ''; }
  };
  function execute(command) {
    const key = command.trim().toUpperCase();
    const line = Object.hasOwn(commands, key) ? commands[key]() : 'اكتب HELP لعرض الأوامر';
    if (line) log.append('› ' + key + '\n' + line + '\n');
    while (log.childNodes.length > 8) log.firstChild.remove();
    log.scrollTop = log.scrollHeight;
  }
  form.onsubmit = event => {
    event.preventDefault();
    execute(field.value);
    field.value = '';
    field.focus();
  };
  execute('HELP');
}
