(function () {
  "use strict";

  var e = React.createElement;

  function Card(props) {
    var name = [props.first_name, props.last_name].filter(Boolean).join(" ") || "—";
    var total = props.labour.reduce(function (sum, d) {
      return sum + d.total;
    }, 0);
    var totalFixed = total.toFixed(1);
    return e(
      "div",
      { className: "card" },
      e("p", { className: "card-name" }, name),
      e(
        "p",
        { className: "card-total" },
        "Total hours: ",
        e("strong", null, totalFixed)
      )
    );
  }

  function App() {
    var state = React.useState({ data: null, loading: true, error: null });
    var data = state[0].data;
    var loading = state[0].loading;
    var error = state[0].error;
    var setState = state[1];

    var filterState = React.useState("");
    var filter = filterState[0];

    React.useEffect(function () {
      fetch("/api/labour_hours")
        .then(function (r) {
          if (!r.ok) throw new Error(r.statusText);
          return r.json();
        })
        .then(function (json) {
          setState({ data: json, loading: false, error: null });
        })
        .catch(function (err) {
          setState({ data: null, loading: false, error: err.message });
        });
    }, []);

    var filtered =
      data && filter.trim()
        ? data.filter(function (emp) {
            var first = (emp.first_name || "").toLowerCase();
            var last = (emp.last_name || "").toLowerCase();
            var term = filter.trim().toLowerCase();
            return first.includes(term) || last.includes(term);
          })
        : data || [];

    var showEmpty = data && data.length > 0 && filtered.length === 0;

    return e(
      "div",
      { className: "app" },
      e(
        "header",
        { className: "header" },
        e("img", {
          className: "logo",
          src: "/assets/logo.svg",
          alt: "Logo",
        }),
        e(
          "div",
          { className: "filter-wrap" },
          e("label", { htmlFor: "filter" }, "Filter employees"),
          e("input", {
            id: "filter",
            type: "text",
            placeholder: "Type to filter by name",
            value: filter,
            onChange: function (ev) {
              filterState[1](ev.target.value);
            },
          })
        )
      ),
      e(
        "main",
        { className: "main" },
        loading &&
          e("div", { className: "loading" }, "Loading…"),
        error &&
          e("div", { className: "error" }, "Error: " + error),
        showEmpty &&
          e(
            "div",
            { className: "empty" },
            e("p", null, "No employees match your search."),
            e("p", null, "Try a different name.")
          ),
        !loading &&
          !error &&
          !showEmpty &&
          filtered.length > 0 &&
          e(
            "div",
            { className: "cards" },
            filtered.map(function (emp) {
              return e(Card, {
                key: emp.employee_id,
                first_name: emp.first_name,
                last_name: emp.last_name,
                labour: emp.labour,
              });
            })
          )
      )
    );
  }

  var root = document.getElementById("root");
  ReactDOM.createRoot(root).render(e(App));
})();
