<?php

namespace App;

use Tirian\Frontend\Content;

// the sidebar: loose pages first, then one section per folder, titled and ordered by its index page
class Nav
{
    static function Sections()
    {
        $sections = [];
        foreach (Content::Pages() as $page) {
            $parts = explode("/", trim($page["path"], "/"));
            $isIndex = str_starts_with(basename($page["file"]), "index.");

            $key = "";
            if (count($parts) > 1 || ($isIndex && $parts[0] != "")) {
                $key = $parts[0];
            }

            if (!isset($sections[$key])) {
                $sections[$key] = [
                    "title" => ucfirst(str_replace("-", " ", $key)),
                    "path" => null,
                    "order" => 1000,
                    "pages" => [],
                ];
            }

            if ($isIndex && $key != "") {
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

    // every page in sidebar order
    static function Flat()
    {
        $flat = [];
        foreach (self::Sections() as $section) {
            if ($section["path"] !== null) {
                $flat[] = ["path" => $section["path"], "title" => $section["title"]];
            }
            foreach ($section["pages"] as $page) {
                $flat[] = ["path" => $page["path"], "title" => $page["title"]];
            }
        }
        return $flat;
    }

    // the pages before and after $path, null at either end
    static function Neighbours($path)
    {
        $flat = self::Flat();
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
