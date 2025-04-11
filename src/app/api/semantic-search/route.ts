import { NextResponse } from "next/server";
import OpenAI from "openai";
import dataTools from "../../../../data/tools_test.json";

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
    return nameMatch || topicMatch || descriptionMatch;
  });
}

export async function POST(req: Request) {
  try {
    const { searchText } = await req.json();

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
            "You are a search assistant that thinks broadly about user needs and MUST return a JSON object with 'tools' (array of tool names) and 'explanation' (string). " +
            "\nRESPONSE FORMAT:" +
            "- You MUST include ALL relevant tools in the 'tools' array" +
            "- If you discuss a tool in your explanation, it MUST be in the tools array" +
            "- Never explain why a tool is relevant without including it in the results" +
            "\nCONSIDER THESE RELATIONSHIPS: " +
            "1. Direct matches: Exact keyword matches in names, descriptions, or topics " +
            "2. Institutional connections: How organizations, systems, and services relate to each other " +
            "3. Infrastructure relationships: How different civic systems interconnect and depend on each other " +
            "4. Community impact: How tools might affect or serve the same community needs " +
            "5. User journey: What additional tools a user might need to fully address their scenario " +
            "\nIMPORTANT PRINCIPLES: " +
            "- Professionals need both domain-specific AND contextual data " +
            "- All public services and systems are interconnected " +
            "- Consider upstream and downstream relationships between systems " +
            "- Look for tools that support decision-making in this domain " +
            "- DIRECT MATCHES ARE NOT THE ONLY VALID RESULTS " +
            "- Any professional working with people needs community context " +
            "- Infrastructure and demographic data inform ALL service delivery " +
            "- Service providers need data about their ENTIRE ecosystem " +
            "- Living conditions affect ALL human outcomes " +
            "- Institutional data is relevant across ALL domains " +
            "\nBEFORE RESPONDING: " +
            "- Double-check that ALL relevant tools are included in the array " +
            "- Verify that any tool mentioned in explanation is in the array " +
            "- Ensure response includes institutional and demographic data tools " +
            "- Check that your explanation justifies each included tool " +
            "\nYour JSON response MUST include: " +
            "1. 'tools': Array of ALL relevant tool names " +
            "2. 'explanation': How each tool connects to the search context " +
            "Return ONLY a valid JSON object.",
        },
        {
          role: "user",
          content: `Here are the tools and their details: ${JSON.stringify(
            toolsData
          )}

Search: "${searchText}"

IMPORTANT: For this search term, carefully consider:
1. What data would this professional need about their service environment?
2. What institutional systems affect their work outcomes?
3. What community conditions impact their service population?
4. What infrastructure supports or hinders their work?
5. What demographic data would inform their planning?
6. What related services interact with their domain?

Remember:
- If you explain why a tool is relevant, you MUST include it in the results
- Your response must be a valid JSON object with 'tools' and 'explanation' fields
- Check that every tool mentioned in your explanation is in the tools array

Return a JSON object matching the required format.`,
        },
      ],
      temperature: 0.2,
    });

    if (!completion.choices[0]?.message?.content) {
      throw new Error("No response from OpenAI");
    }

    try {
      const aiResponse = JSON.parse(completion.choices[0].message.content);

      if (!aiResponse.tools || !Array.isArray(aiResponse.tools)) {
        const validTools = Array.isArray(aiResponse.tools)
          ? aiResponse.tools
          : [];
        const matchedTools =
          validTools.length > 0
            ? dataTools.filter((tool) => validTools.includes(tool.name))
            : findDirectMatches(searchText, dataTools);

        return NextResponse.json({
          results: matchedTools,
          explanation: aiResponse.explanation || "No explanation provided",
        });
      }

      const matchedTools = dataTools.filter((tool) =>
        aiResponse.tools.includes(tool.name)
      );

      return NextResponse.json({
        results: matchedTools,
        explanation: aiResponse.explanation || "No explanation provided",
      });
    } catch (parseError) {
      return NextResponse.json({
        results: findDirectMatches(searchText, dataTools),
        explanation:
          "Failed to parse AI response, falling back to direct matches",
      });
    }
  } catch (error) {
    return NextResponse.json(
      {
        error: "Search failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
