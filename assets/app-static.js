/* 静态演示版脚本：所有数据存在本机 localStorage，不需要 PHP / 数据库 */
(function () {
  'use strict';

  var LS = {
    user: 'zy_user',
    posts: 'zy_posts',
    likes: 'zy_likes',
    votes: 'zy_votes',
    comments: 'zy_comments'
  };

  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function me() {
    var u = read(LS.user, null);
    return u && u.name ? u : null;
  }

  var SEED_POSTS = [
    {
      id: 1, name: '雪夜看片', topic: '#观后感', ago: '8 小时前', likes: 18, mine: false,
      text: '重看《悬崖之上》，张宪臣在雪地里被按住那一刻，没有挣扎，只是把眼睛闭上了半秒。那半秒里什么都有了。'
    },
    {
      id: 2, name: '旧电视', topic: '#角色打卡', ago: '9 小时前', likes: 24, mine: false,
      text: '《狂飙》里安欣从派出所出来，头发已经白了一半，走路还是那个姿势。'
    },
    {
      id: 3, name: '小太爷的兵', topic: '#演技讨论', ago: '11 小时前', likes: 31, mine: false,
      text: '他的表演有个特点：越大的情绪，动作越小。《亲爱的》里韩德忠在走廊上签字，手抖得几乎看不见。'
    },
    {
      id: 4, name: '纸上观影', topic: '#台词收藏', ago: '15 小时前', likes: 15, mine: false,
      text: '“演员不能离开生活，不然就是纸上谈兵。”把这句话抄在了剧本扉页。'
    }
  ];

  var SEED_COMMENTS = {
    3: [{ name: '幕后所', text: '所谓“收着演”，比放开难多了。', ago: '8 小时前' }]
  };

  var POLL_ITEMS = ['士兵突击', '我的团长我的团', '鸡毛飞上天', '红海行动', '悬崖之上', '狂飙', '三大队'];

  /* ---------- 顶栏账号区 ---------- */
  function renderHeader() {
    var box = document.querySelector('.account');
    if (!box) return;
    var u = me();
    if (!u) return;
    var initial = (u.name || '译').slice(0, 1);
    box.innerHTML =
      '<a class="who" href="account.html" title="个人中心">' +
        '<span class="who-avatar' + (u.avatar ? ' has-img' : '') + '">' +
          (u.avatar ? '<img src="' + u.avatar + '" alt="' + esc(u.name) + '">' : esc(initial)) +
        '</span>' +
        '<span class="who-name">' + esc(u.name) + '</span>' +
      '</a>' +
      '<button type="button" class="link-btn" id="zyLogout">退出</button>';
    var btn = document.getElementById('zyLogout');
    if (btn) {
      btn.addEventListener('click', function () {
        localStorage.removeItem(LS.user);
        location.href = 'index.html';
      });
    }
  }

  /* ---------- 作品筛选 ---------- */
  function initWorks() {
    var box = document.getElementById('workFilters');
    if (!box) return;
    box.addEventListener('click', function (e) {
      var btn = e.target.closest('.filter');
      if (!btn) return;
      box.querySelectorAll('.filter').forEach(function (b) { b.classList.remove('on'); });
      btn.classList.add('on');
      var type = btn.getAttribute('data-type');
      document.querySelectorAll('#workGrid .work-card').forEach(function (card) {
        var hit = type === 'all' || card.getAttribute('data-type') === type;
        if (hit) card.removeAttribute('hidden');
        else card.setAttribute('hidden', 'hidden');
      });
    });
  }

  /* ---------- 社区 ---------- */
  function allPosts() {
    var local = read(LS.posts, []);
    return local.concat(SEED_POSTS);
  }

  function commentsFor(id) {
    var store = read(LS.comments, {});
    var mine = store[id] || [];
    return (SEED_COMMENTS[id] || []).concat(mine);
  }

  function renderFeed(state) {
    var feed = document.getElementById('feed');
    var stat = document.getElementById('feedStat');
    if (!feed) return;
    var posts = allPosts();
    if (state.filter === 'mine') {
      posts = posts.filter(function (p) { return p.mine; });
    } else if (state.filter !== 'all') {
      posts = posts.filter(function (p) { return p.topic === state.filter; });
    }
    if (state.sort === 'old') posts = posts.slice().reverse();
    if (stat) stat.textContent = '共 ' + allPosts().length + ' 条 · 显示 ' + posts.length + ' 条';

    if (!posts.length) {
      feed.innerHTML = '<div class="empty"><span>' +
        (state.filter === 'mine' ? '本机还没有你发的帖子，写下第一条吧。' : '这个话题还没有帖子，来写下第一条。') +
        '</span></div>';
      return;
    }

    var likes = read(LS.likes, {});
    feed.innerHTML = posts.map(function (p) {
      var liked = !!likes[p.id];
      var count = p.likes + (liked ? 1 : 0);
      var avatar = p.mine && me() && me().avatar
        ? '<div class="avatar has-img"><img src="' + me().avatar + '" alt=""></div>'
        : '<div class="avatar"><span>' + esc((p.name || '译').slice(0, 1)) + '</span></div>';
      var comments = commentsFor(p.id).map(function (c) {
        return '<div class="reply"><b>' + esc(c.name) + '</b><span>' + esc(c.text) + '</span><span>' + esc(c.ago) + '</span></div>';
      }).join('');
      return '' +
        '<article class="post" data-id="' + p.id + '">' + avatar +
          '<div class="post-body">' +
            '<div class="post-head">' +
              '<span class="p-name">' + esc(p.name) + '</span>' +
              '<span class="p-topic">' + esc(p.topic) + '</span>' +
              '<span class="p-time">' + esc(p.ago) + '</span>' +
            '</div>' +
            '<p class="p-text">' + esc(p.text) + '</p>' +
            '<div class="p-actions">' +
              '<button type="button" class="p-act like' + (liked ? ' liked' : '') + '" data-act="like">' +
                '<span>' + (liked ? '♥' : '♡') + '</span><span>' + count + '</span>' +
              '</button>' +
              '<button type="button" class="p-act" data-act="reply"><span>回应</span><span>' + commentsFor(p.id).length + '</span></button>' +
              (p.mine ? '<button type="button" class="p-act del" data-act="del">删除</button>' : '') +
            '</div>' +
            '<div class="reply-box">' +
              '<textarea class="reply-input" maxlength="200" placeholder="回应这条帖子（保存在本机）"></textarea>' +
              '<button type="button" class="reply-send" data-act="send">发送回应</button>' +
            '</div>' +
            (comments ? '<div class="replies">' + comments + '</div>' : '') +
          '</div>' +
        '</article>';
    }).join('');
  }

  function initCommunity() {
    var feed = document.getElementById('feed');
    if (!feed) return;

    var state = { filter: 'all', sort: 'new' };

    // 顶栏“我的”筛选
    var filters = document.getElementById('feedFilters');
    if (filters && me()) {
      var mineBtn = document.createElement('button');
      mineBtn.className = 'f-filt';
      mineBtn.setAttribute('data-f', 'mine');
      mineBtn.textContent = '我的';
      filters.appendChild(mineBtn);
    }

    // 发帖框
    var who = document.getElementById('composerWho');
    if (who) who.textContent = me() ? me().name : 'DEMO';
    var mode = document.getElementById('composerMode');
    if (mode) mode.textContent = me() ? '保存在本机' : '未设置昵称';

    var input = document.getElementById('postInput');
    var counter = document.getElementById('charCount');
    if (input && counter) {
      input.addEventListener('input', function () {
        counter.textContent = input.value.length + ' / 400';
      });
    }

    var picked = '#观后感';
    document.querySelectorAll('#topicPicker .topic-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('#topicPicker .topic-btn').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        picked = b.getAttribute('data-topic');
      });
    });

    var tip = document.getElementById('composerTip');
    var publish = document.getElementById('publishBtn');
    if (publish) {
      publish.addEventListener('click', function () {
        var u = me();
        if (!u) {
          tip.textContent = '静态演示版：先到登录页设置一个昵称，再回来发帖。';
          tip.className = 'form-tip bad';
          return;
        }
        var text = (input.value || '').trim();
        if (text.length < 2) {
          tip.textContent = '至少写 2 个字。';
          tip.className = 'form-tip bad';
          return;
        }
        var local = read(LS.posts, []);
        local.unshift({
          id: Date.now(), name: u.name, topic: picked, text: text,
          likes: 0, mine: true, ago: '刚刚'
        });
        if (!write(LS.posts, local)) {
          tip.textContent = '浏览器存储已满，先到个人中心清一下本机数据。';
          tip.className = 'form-tip bad';
          return;
        }
        input.value = '';
        counter.textContent = '0 / 400';
        tip.textContent = '已发布（只在这台设备的浏览器里可见）。';
        tip.className = 'form-tip good';
        state.filter = 'all';
        document.querySelectorAll('#feedFilters .f-filt').forEach(function (x) {
          x.classList.toggle('on', x.getAttribute('data-f') === 'all');
        });
        renderFeed(state);
      });
    }

    feed.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-act]');
      if (!btn) return;
      var post = btn.closest('.post');
      var id = Number(post.getAttribute('data-id'));
      var act = btn.getAttribute('data-act');

      if (act === 'like') {
        var likes = read(LS.likes, {});
        if (likes[id]) delete likes[id]; else likes[id] = 1;
        write(LS.likes, likes);
        renderFeed(state);
      } else if (act === 'reply') {
        var box = post.querySelector('.reply-box');
        box.classList.toggle('open');
        if (box.classList.contains('open')) post.querySelector('.reply-input').focus();
      } else if (act === 'send') {
        var u = me();
        if (!u) {
          alert('静态演示版：先到登录页设置昵称，再回应。');
          return;
        }
        var ta = post.querySelector('.reply-input');
        var text = (ta.value || '').trim();
        if (text.length < 2) return;
        var store = read(LS.comments, {});
        if (!store[id]) store[id] = [];
        store[id].push({ name: u.name, text: text, ago: '刚刚' });
        write(LS.comments, store);
        renderFeed(state);
      } else if (act === 'del') {
        if (!confirm('删除这条帖子？')) return;
        var local = read(LS.posts, []).filter(function (p) { return p.id !== id; });
        write(LS.posts, local);
        renderFeed(state);
      }
    });

    if (filters) {
      filters.addEventListener('click', function (e) {
        var b = e.target.closest('.f-filt');
        if (!b) return;
        filters.querySelectorAll('.f-filt').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        state.filter = b.getAttribute('data-f');
        renderFeed(state);
      });
    }

    var sortBtn = document.getElementById('sortBtn');
    if (sortBtn) {
      sortBtn.addEventListener('click', function () {
        state.sort = state.sort === 'new' ? 'old' : 'new';
        sortBtn.textContent = state.sort === 'new' ? '最新优先' : '最早优先';
        renderFeed(state);
      });
    }

    renderFeed(state);
    renderPoll();
  }

  /* ---------- 投票 ---------- */
  function renderPoll() {
    var box = document.getElementById('pollBox');
    if (!box) return;
    var votes = read(LS.votes, {});
    var total = 0;
    POLL_ITEMS.forEach(function (w) { total += votes[w] || 0; });
    var totalEl = document.getElementById('pollTotal');
    if (totalEl) totalEl.textContent = total + ' 票';

    box.innerHTML = POLL_ITEMS.map(function (w) {
      var n = votes[w] || 0;
      var pct = total ? Math.round(n * 100 / total) : 0;
      return '<button type="button" class="poll-opt' + (n ? ' mine' : '') + '" data-work="' + esc(w) + '">' +
        '<span class="poll-row">' +
          '<span class="poll-name">' + esc(w) + (n ? ' ✓' : '') + '</span>' +
          '<span class="poll-pct">' + pct + '%</span>' +
        '</span>' +
        '<span class="poll-bar"><i style="width:' + pct + '%"></i></span>' +
      '</button>';
    }).join('');

    box.querySelectorAll('.poll-opt').forEach(function (row) {
      row.addEventListener('click', function () {
        var w = row.getAttribute('data-work');
        var v = read(LS.votes, {});
        if (v[w]) delete v[w]; else v[w] = 1;
        write(LS.votes, v);
        renderPoll();
      });
    });
  }

  /* ---------- 登录（演示） ---------- */
  function initLogin() {
    var form = document.getElementById('demoLogin');
    if (!form) return;
    var email = document.getElementById('demoEmail');
    var nick = document.getElementById('demoName');
    var code = document.getElementById('demoCode');
    var send = document.getElementById('demoSend');
    var hint = document.getElementById('demoHint');
    var msg = document.getElementById('demoMsg');
    var current = '';

    send.addEventListener('click', function () {
      var v = (email.value || '').trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) {
        msg.textContent = '先填一个能用的邮箱格式。';
        msg.className = 'form-msg bad';
        return;
      }
      current = String(Math.floor(100000 + Math.random() * 900000));
      hint.hidden = false;
      hint.textContent = '演示模式不发邮件，验证码是：' + current;
      msg.textContent = '验证码已“发送”，把它填到下面。';
      msg.className = 'form-msg';
      send.textContent = '重新发送';
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!current) {
        msg.textContent = '先点“发送验证码”。';
        msg.className = 'form-msg bad';
        return;
      }
      if ((code.value || '').trim() !== current) {
        msg.textContent = '验证码不对，再看一眼。';
        msg.className = 'form-msg bad';
        return;
      }
      var name = (nick.value || '').trim();
      if (name.length < 2) {
        msg.textContent = '昵称至少 2 个字。';
        msg.className = 'form-msg bad';
        return;
      }
      var old = read(LS.user, null) || {};
      write(LS.user, { name: name, email: email.value.trim(), avatar: old.avatar || '', since: old.since || Date.now() });
      location.href = 'account.html';
    });
  }

  /* ---------- 个人中心 ---------- */
  function initAccount() {
    var nameInput = document.getElementById('accountName');
    if (!nameInput) return;
    var u = me();
    if (!u) {
      location.replace('login.html');
      return;
    }
    var emailInput = document.getElementById('accountEmail');
    var preview = document.getElementById('avatarPreview');
    var file = document.getElementById('avatarInput');
    var remove = document.getElementById('removeAvatar');
    var msg = document.getElementById('accountMsg');
    var form = document.getElementById('accountForm');
    var avatar = u.avatar || '';

    nameInput.value = u.name;
    if (emailInput) emailInput.value = u.email || '（演示模式未填）';
    paint();

    function paint() {
      if (!preview) return;
      preview.classList.toggle('has-img', !!avatar);
      preview.innerHTML = avatar ? '<img src="' + avatar + '" alt="当前头像">' : '<span>' + esc(u.name.slice(0, 1)) + '</span>';
    }

    if (file) {
      file.addEventListener('change', function () {
        var f = file.files && file.files[0];
        if (!f) return;
        if (f.size > 4 * 1024 * 1024) {
          msg.textContent = '图片太大了，换一张 4MB 以内的。';
          msg.className = 'form-msg bad';
          return;
        }
        var reader = new FileReader();
        reader.onload = function () {
          var img = new Image();
          img.onload = function () {
            var size = 256;
            var c = document.createElement('canvas');
            c.width = size; c.height = size;
            var ctx = c.getContext('2d');
            var s = Math.min(img.width, img.height);
            ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
            avatar = c.toDataURL('image/jpeg', 0.85);
            paint();
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(f);
      });
    }

    if (remove) {
      remove.addEventListener('change', function () {
        if (remove.checked) { avatar = ''; paint(); }
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (nameInput.value || '').trim();
      if (name.length < 2 || name.length > 16) {
        msg.textContent = '昵称 2–16 个字。';
        msg.className = 'form-msg bad';
        return;
      }
      u.name = name;
      u.avatar = avatar;
      if (!write(LS.user, u)) {
        msg.textContent = '浏览器存储已满，头像换小一点再试。';
        msg.className = 'form-msg bad';
        return;
      }
      // 同步本机帖子的署名
      var posts = read(LS.posts, []);
      posts.forEach(function (p) { if (p.mine) p.name = name; });
      write(LS.posts, posts);
      msg.textContent = '已保存（只影响这台设备）。';
      msg.className = 'form-msg good';
      renderHeader();
      paintStats();
    });

    var clear = document.getElementById('clearLocal');
    if (clear) {
      clear.addEventListener('click', function () {
        if (!confirm('清空本机保存的昵称、帖子、点赞和投票？')) return;
        Object.keys(LS).forEach(function (k) { localStorage.removeItem(LS[k]); });
        location.href = 'index.html';
      });
    }

    paintStats();

    function paintStats() {
      var posts = read(LS.posts, []).filter(function (p) { return p.mine; });
      var comments = read(LS.comments, {});
      var cCount = 0;
      Object.keys(comments).forEach(function (k) { cCount += comments[k].length; });
      var likes = read(LS.likes, {});
      var lCount = Object.keys(likes).length;
      var elPosts = document.getElementById('statPosts');
      var elComments = document.getElementById('statComments');
      var elLikes = document.getElementById('statLikes');
      if (elPosts) elPosts.textContent = posts.length;
      if (elComments) elComments.textContent = cCount;
      if (elLikes) elLikes.textContent = lCount;
      var since = document.getElementById('accountSince');
      if (since && u.since) {
        var d = new Date(u.since);
        since.textContent = 'SINCE ' + d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0');
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    renderHeader();
    initWorks();
    initCommunity();
    initLogin();
    initAccount();
  });
})();
