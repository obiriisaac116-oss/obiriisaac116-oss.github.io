'use strict';

if (window.CMS) {
  var React = window.CMS.React;
  var h = window.CMS.createElement;
  var createClass = window.CMS.createClass;

  window.CMS.registerPreviewStyle('/assets/css/styles.css');

  function md(text) {
    return (window.marked && window.marked.parse(text || '')) || '';
  }

  function get(entry, field) {
    return entry.getIn(['data', field], entry.getIn([field]));
  }

  if (createClass && h) {
    var PostPreview = createClass({
      render: function () {
        var entry = this.props.entry;
        var topic = get(entry, 'topic') || '';
        var date = get(entry, 'date') || '';
        return h('div', null,
          h('span', { className: 'pill' }, String(topic)),
          h('p', { className: 'muted' }, String(date)),
          h('h2', null, String(get(entry, 'title') || '')),
          h('p', null, String(get(entry, 'summary') || '')),
          h('div', {
            className: 'post-body',
            dangerouslySetInnerHTML: { __html: md(String(get(entry, 'body') || '')) }
          })
        );
      }
    });

    var PROJECT_SECTIONS = [
      ['problem', 'The problem'],
      ['solution', 'The solution'],
      ['how_it_worked', 'How it worked'],
      ['what_i_learned', 'What I learned']
    ];

    var ProjectPreview = createClass({
      render: function () {
        var entry = this.props.entry;
        var tags = entry.getIn(['data', 'tags']);
        if (tags && typeof tags.toJS === 'function') tags = tags.toJS();
        var tagList = Array.isArray(tags)
          ? tags
          : (tags ? String(tags).split(',').map(function (t) { return t.trim(); }).filter(Boolean) : []);

        var children = [
          h('h2', null, String(get(entry, 'title') || '')),
          h('p', null, String(get(entry, 'summary') || ''))
        ];

        PROJECT_SECTIONS.forEach(function (pair) {
          var value = get(entry, pair[0]);
          if (value) {
            children.push(h('h2', null, pair[1]));
            children.push(h('div', {
              className: 'post-body',
              dangerouslySetInnerHTML: { __html: md(String(value)) }
            }));
          }
        });

        if (tagList.length) {
          children.push(h('p', null,
            tagList.map(function (tag, i) {
              return h('span', { key: i, className: 'pill' }, String(tag).trim());
            })
          ));
        }

        return h.apply(null, ['div', null].concat(children));
      }
    });

    window.CMS.registerPreviewTemplate('blog', PostPreview);
    window.CMS.registerPreviewTemplate('projects', ProjectPreview);
  }
}
