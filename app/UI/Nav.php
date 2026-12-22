<?php

namespace App\UI;

use Tirian\Frontend\Content;

// the top folders in site/Content/Docs are tabs, the folders inside those are sidebar sections
class Nav
{
    // the tab a page from Content::Pages() is in
    private static function TabOf($page)
    {
        return explode("/", $page["folder"])[0];
    }

    // the tab the page at $path is in
    static function TabFor($path)
    {
        foreach (Content::Pages() as $page) {
            if ($page["path"] == $path) {
                return self::TabOf($page);
            }
        }
        return "";
    }

    // every top folder with an index page, named after the folder and ordered by the index page
    static function Tabs()
    {
        $tabs = [];
        foreach (Content::Pages() as $page) {
            $tab = self::TabOf($page);
            if (!$page["index"] || $tab == "" || $page["folder"] != $tab) {
                continue;
            }
            $tabs[] = ["title" => $tab, "path" => $page["path"]];
        }
        return $tabs;
    }

    // a tab's sidebar: its index and loose pages first, then one section per folder, titled and ordered by its index page
    static function Sections($tab)
    {
        $sections = [];
        foreach (Content::Pages() as $page) {
            if (self::TabOf($page) != $tab) {
                continue;
            }

            $key = "";
            $parts = explode("/", $page["folder"]);
            if (isset($parts[1])) {
                $key = $parts[1];
            }

            if (!isset($sections[$key])) {
                $sections[$key] = [
                    "title" => ucfirst(str_replace("-", " ", $key)),
                    "path" => null,
                    "order" => 1000,
                    "pages" => [],
                ];
            }

            // the tab's own index, its order is for the tabs so in here it's always first
            if ($page["index"] && $key == "") {
                array_unshift($sections[$key]["pages"], $page);
                continue;
            }
            if ($page["index"] && $page["folder"] == $tab . "/" . $key) {
                $sections[$key]["title"] = $page["title"];
                $sections[$key]["path"] = $page["path"];
                $sections[$key]["order"] = $page["order"];
                continue;
            }
            $sections[$key]["pages"][] = $page;
        }

        uksort($sections, function ($a, $b) use ($sections) {
            if ($a == "") {
                return -1;
            }
            if ($b == "") {
                return 1;
            }
            if ($sections[$a]["order"] != $sections[$b]["order"]) {
                return $sections[$a]["order"] <=> $sections[$b]["order"];
            }
            return strcmp($a, $b);
        });
        return $sections;
    }

    // every page of a tab in sidebar order
    static function Flat($tab)
    {
        $flat = [];
        foreach (self::Sections($tab) as $section) {
            if ($section["path"] !== null) {
                $flat[] = ["path" => $section["path"], "title" => $section["title"]];
            }
            foreach ($section["pages"] as $page) {
                $flat[] = ["path" => $page["path"], "title" => $page["title"]];
            }
        }
        return $flat;
    }

    // the pages before and after $path in its tab, null at either end
    static function Neighbours($path)
    {
        $flat = self::Flat(self::TabFor($path));
        $result = ["previous" => null, "next" => null];

        foreach ($flat as $index => $page) {
            if ($page["path"] != $path) {
                continue;
            }
            if ($index > 0) {
                $result["previous"] = $flat[$index - 1];
            }
            if ($index < count($flat) - 1) {
                $result["next"] = $flat[$index + 1];
            }
        }
        return $result;
    }
}
