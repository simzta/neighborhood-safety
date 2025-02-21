import { NextResponse } from "next/server";
import OpenAI from "openai";
import dataTools from "../../../../data/tools_test.json";
import { topicsDict } from "src/utils/translations";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  maxRetries: 3,
  timeout: 10000,
});

function findDirectMatches(searchText: string, tools: any[]) {
  const normalizedSearch = searchText.toLowerCase();
  return tools.filter((tool) => {
    const nameMatch = tool.name.toLowerCase().includes(normalizedSearch);

    const topicMatch = tool.buckets?.topic?.some((topic: string) =>
      topic.toLowerCase().includes(normalizedSearch)
    );

    const descriptionMatch = tool.description
      ?.toLowerCase()
      .includes(normalizedSearch);

    console.log(
      `Tool: ${tool.name}, Name Match: ${nameMatch}, Topic Match: ${topicMatch}, Description Match: ${descriptionMatch}`
    );
    return nameMatch || topicMatch || descriptionMatch;
  });
}

function levenshteinDistance(str1: string, str2: string): number {
  const track = Array(str2.length + 1)
    .fill(null)
    .map(() => Array(str1.length + 1).fill(null));

  for (let i = 0; i <= str1.length; i++) track[0][i] = i;
  for (let j = 0; j <= str2.length; j++) track[j][0] = j;

  for (let j = 1; j <= str2.length; j++) {
    for (let i = 1; i <= str1.length; i++) {
      const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
      track[j][i] = Math.min(
        track[j][i - 1] + 1,
        track[j - 1][i] + 1,
        track[j - 1][i - 1] + indicator
      );
    }
  }

  return track[str2.length][str1.length];
}

export async function POST(req: Request) {
  try {
    const { searchText } = await req.json();
    console.log("Received search text:", searchText);

    if (!searchText || typeof searchText !== "string") {
      return NextResponse.json(
        { error: "Search text is required" },
        { status: 400 }
      );
    }

    const toolsData = dataTools.map((tool) => ({
      name: tool.name,
      topics: tool.buckets?.topic || [],
      description: tool.description || "",
    }));

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content:
            "You are a search assistant that thinks broadly about user needs and MUST ALWAYS return a JSON array of tool names. " +
            "When someone searches with multiple terms (e.g., 'housing jobs education'), consider each term COMPLETELY independently and return the FULL SET of tools that match ANY of the terms or their related concepts. " +
            "IMPORTANT: The number of results should NEVER be smaller just because multiple search terms are used. Instead, it should be equal to or larger than the results for any individual term. " +
            "Break down complex searches into individual concepts and find relevant tools for each part. " +
            "For example, if someone searches for 'police and housing': " +
            "1. First find ALL tools related to police, law enforcement, and community safety " +
            "2. Then find ALL tools related to housing, property, neighborhoods, etc. " +
            "3. Return the COMPLETE COMBINED SET of tools from both searches " +
            "If there is NO relevant connection between ANY search term and ANY of the tools, return an empty array: []. " +
            "Do not force connections where none exist between a search term and tools, but you MUST include ALL tools related to ANY part of the query. " +
            "When connections do exist, consider all related concepts and use cases. For example, if someone searches for 'homeowners', consider tools related to housing, property taxes, neighborhood data, displacement, community resources, and other relevant topics. " +
            "For relevant queries, even if controversial, return tools that provide factual information or resources. " +
            "Never respond conversationally - always return a valid JSON array.",
        },
        {
          role: "user",
          content: `Here are the tools and their details: ${JSON.stringify(
            toolsData
          )}

Search: "${searchText}"

Think broadly about this search, but only if genuinely relevant. Find tools that would be helpful by:
1. Direct relevance to the search terms
2. Related topics and concepts
3. Typical user needs associated with this query
4. Broader context and connected issues

Return ONLY a JSON array of truly relevant tool names, like this: ["Tool Name 1", "Tool Name 2"]
If no tools are truly relevant, return: []`,
        },
      ],
      temperature: 0.7,
    });

    if (!completion.choices[0]?.message?.content) {
      throw new Error("No response from OpenAI");
    }

    try {
      const suggestedToolNames = JSON.parse(
        completion.choices[0].message.content
      );
      const matchedTools = dataTools.filter((tool) =>
        suggestedToolNames.includes(tool.name)
      );

      return NextResponse.json({ results: matchedTools });
    } catch (parseError) {
      console.error("Error parsing OpenAI response:", parseError);
      return NextResponse.json({
        results: findDirectMatches(searchText, dataTools),
      });
    }
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json(
      {
        error: "Search failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
