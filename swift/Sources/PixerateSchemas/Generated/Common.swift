// Generated from @pixerate/schemas common contracts by scripts/gen-swift.mjs. Do not edit.
import Foundation

public enum AspectRatio: String, Codable, Sendable, CaseIterable {
    case r1_1 = "1:1"
    case r2_3 = "2:3"
    case r3_2 = "3:2"
    case r3_4 = "3:4"
    case r4_3 = "4:3"
    case r4_5 = "4:5"
    case r5_4 = "5:4"
    case r9_16 = "9:16"
    case r16_9 = "16:9"
    case r21_9 = "21:9"
    case r1_4 = "1:4"
    case r4_1 = "4:1"
    case r1_8 = "1:8"
    case r8_1 = "8:1"
}

public enum DepthColormap: String, Codable, Sendable, CaseIterable {
    case grayscale = "grayscale"
    case inferno = "inferno"
    case magma = "magma"
    case plasma = "plasma"
    case viridis = "viridis"
}

public enum ImageBackgroundMode: String, Codable, Sendable, CaseIterable {
    case auto = "auto"
    case transparent = "transparent"
    case opaque = "opaque"
}

public enum ImageSize: String, Codable, Sendable, CaseIterable {
    case r512 = "512"
    case r1K = "1K"
    case r2K = "2K"
    case r4K = "4K"
    case r8K = "8K"
}

public enum ImageThinkingLevel: String, Codable, Sendable, CaseIterable {
    case minimal = "minimal"
    case medium = "medium"
    case high = "high"
}

public enum ServiceClient: String, Codable, Sendable, CaseIterable {
    case pixerate = "pixerate"
    case slopmachine = "slopmachine"
    case social = "social"
    case surrealui = "surrealui"
    case surrealUi = "surreal-ui"
    case symphonia = "symphonia"
    case flair = "flair"
    case operative = "operative"
    case uchiage = "uchiage"
    case jazzpaint = "jazzpaint"
    case swash = "swash"
    case unknown = "unknown"
}

public enum VideoAspectRatio: String, Codable, Sendable, CaseIterable {
    case r9_16 = "9:16"
    case r16_9 = "16:9"
}

public enum VideoResolution: String, Codable, Sendable, CaseIterable {
    case r360p = "360p"
    case r720p = "720p"
    case r1080p = "1080p"
    case r4k = "4k"
    case r360P = "360P"
    case r720P = "720P"
    case r1080P = "1080P"
    case r4K = "4K"
}

public struct ImageBrandKitDirective: Codable, Sendable, Equatable {
    public var name: String?
    public var colors: [ImageColorDirective]?
    public var fonts: [ImageFontDirective]?
    public var rules: [String]?

    enum CodingKeys: String, CodingKey {
        case name = "name"
        case colors = "colors"
        case fonts = "fonts"
        case rules = "rules"
    }

    public init(
        name: String? = nil,
        colors: [ImageColorDirective]? = nil,
        fonts: [ImageFontDirective]? = nil,
        rules: [String]? = nil
    ) {
        self.name = name
        self.colors = colors
        self.fonts = fonts
        self.rules = rules
    }

    public init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        self.name = try container.decodeIfPresent(String.self, forKey: .name)
        self.colors = try container.decodeIfPresent([ImageColorDirective].self, forKey: .colors)
        self.fonts = try container.decodeIfPresent([ImageFontDirective].self, forKey: .fonts)
        self.rules = try container.decodeIfPresent([String].self, forKey: .rules)
    }

    public func encode(to encoder: Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encodeIfPresent(name, forKey: .name)
        try container.encodeIfPresent(colors, forKey: .colors)
        try container.encodeIfPresent(fonts, forKey: .fonts)
        try container.encodeIfPresent(rules, forKey: .rules)
    }
}

public struct ImageColorDirective: Codable, Sendable, Equatable {
    public var hex: String
    public var role: String?
    public var name: String?

    enum CodingKeys: String, CodingKey {
        case hex = "hex"
        case role = "role"
        case name = "name"
    }

    public init(
        hex: String,
        role: String? = nil,
        name: String? = nil
    ) {
        self.hex = hex
        self.role = role
        self.name = name
    }

    public init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        self.hex = try container.decode(String.self, forKey: .hex)
        self.role = try container.decodeIfPresent(String.self, forKey: .role)
        self.name = try container.decodeIfPresent(String.self, forKey: .name)
    }

    public func encode(to encoder: Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(hex, forKey: .hex)
        try container.encodeIfPresent(role, forKey: .role)
        try container.encodeIfPresent(name, forKey: .name)
    }
}

public enum ImageFontDirectiveStyle: String, Codable, Sendable, CaseIterable {
    case normal = "normal"
    case italic = "italic"
}

public struct ImageFontDirective: Codable, Sendable, Equatable {
    public var family: String
    public var weight: JSONValue?
    public var style: ImageFontDirectiveStyle?
    public var role: String?

    enum CodingKeys: String, CodingKey {
        case family = "family"
        case weight = "weight"
        case style = "style"
        case role = "role"
    }

    public init(
        family: String,
        weight: JSONValue? = nil,
        style: ImageFontDirectiveStyle? = nil,
        role: String? = nil
    ) {
        self.family = family
        self.weight = weight
        self.style = style
        self.role = role
    }

    public init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        self.family = try container.decode(String.self, forKey: .family)
        self.weight = try container.decodeIfPresent(JSONValue.self, forKey: .weight)
        self.style = try container.decodeIfPresent(ImageFontDirectiveStyle.self, forKey: .style)
        self.role = try container.decodeIfPresent(String.self, forKey: .role)
    }

    public func encode(to encoder: Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(family, forKey: .family)
        try container.encodeIfPresent(weight, forKey: .weight)
        try container.encodeIfPresent(style, forKey: .style)
        try container.encodeIfPresent(role, forKey: .role)
    }
}

public struct VideoAttachmentData: Codable, Sendable, Equatable {
    public var bytesBase64Encoded: String?
    public var data: JSONValue?
    public var mimeType: String?
    public var url: String?

    enum CodingKeys: String, CodingKey {
        case bytesBase64Encoded = "bytesBase64Encoded"
        case data = "data"
        case mimeType = "mimeType"
        case url = "url"
    }

    public init(
        bytesBase64Encoded: String? = nil,
        data: JSONValue? = nil,
        mimeType: String? = nil,
        url: String? = nil
    ) {
        self.bytesBase64Encoded = bytesBase64Encoded
        self.data = data
        self.mimeType = mimeType
        self.url = url
    }

    public init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        self.bytesBase64Encoded = try container.decodeIfPresent(String.self, forKey: .bytesBase64Encoded)
        self.data = try container.decodeIfPresent(JSONValue.self, forKey: .data)
        self.mimeType = try container.decodeIfPresent(String.self, forKey: .mimeType)
        self.url = try container.decodeIfPresent(String.self, forKey: .url)
    }

    public func encode(to encoder: Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encodeIfPresent(bytesBase64Encoded, forKey: .bytesBase64Encoded)
        try container.encodeIfPresent(data, forKey: .data)
        try container.encodeIfPresent(mimeType, forKey: .mimeType)
        try container.encodeIfPresent(url, forKey: .url)
    }
}

/// A string, or a `VideoAttachmentData` object.
public enum VideoAttachment: Codable, Sendable, Equatable {
    case string(String)
    case object(VideoAttachmentData)

    public init(from decoder: Decoder) throws {
        if let container = try? decoder.singleValueContainer(), let string = try? container.decode(String.self) {
            self = .string(string)
            return
        }
        self = .object(try VideoAttachmentData(from: decoder))
    }

    public func encode(to encoder: Encoder) throws {
        switch self {
        case .string(let string):
            var container = encoder.singleValueContainer()
            try container.encode(string)
        case .object(let data):
            try data.encode(to: encoder)
        }
    }
}

public struct VideoFrameImageData: Codable, Sendable, Equatable {
    public var bytesBase64Encoded: String?
    public var data: String?
    public var mimeType: String?

    enum CodingKeys: String, CodingKey {
        case bytesBase64Encoded = "bytesBase64Encoded"
        case data = "data"
        case mimeType = "mimeType"
    }

    public init(
        bytesBase64Encoded: String? = nil,
        data: String? = nil,
        mimeType: String? = nil
    ) {
        self.bytesBase64Encoded = bytesBase64Encoded
        self.data = data
        self.mimeType = mimeType
    }

    public init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        self.bytesBase64Encoded = try container.decodeIfPresent(String.self, forKey: .bytesBase64Encoded)
        self.data = try container.decodeIfPresent(String.self, forKey: .data)
        self.mimeType = try container.decodeIfPresent(String.self, forKey: .mimeType)
    }

    public func encode(to encoder: Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encodeIfPresent(bytesBase64Encoded, forKey: .bytesBase64Encoded)
        try container.encodeIfPresent(data, forKey: .data)
        try container.encodeIfPresent(mimeType, forKey: .mimeType)
    }
}

/// A string, or a `VideoFrameImageData` object.
public enum VideoFrameImage: Codable, Sendable, Equatable {
    case string(String)
    case object(VideoFrameImageData)

    public init(from decoder: Decoder) throws {
        if let container = try? decoder.singleValueContainer(), let string = try? container.decode(String.self) {
            self = .string(string)
            return
        }
        self = .object(try VideoFrameImageData(from: decoder))
    }

    public func encode(to encoder: Encoder) throws {
        switch self {
        case .string(let string):
            var container = encoder.singleValueContainer()
            try container.encode(string)
        case .object(let data):
            try data.encode(to: encoder)
        }
    }
}
